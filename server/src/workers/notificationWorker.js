import { randomUUID } from "node:crypto";

import pool from "../config/db.js";
import { renderNotificationEmail } from "../services/notificationEmailRenderer.js";
import { sendNotificationEmail } from "../services/emailService.js";

const POLL_INTERVAL_MS = 5000;
const STALE_LOCK_MINUTES = 5;
const HEARTBEAT_INTERVAL_MS = 60 * 1000;
const BASE_RETRY_DELAY_SECONDS = 30;
const MAX_RETRY_DELAY_SECONDS = 3600;

let activeWorker = null;

const sleep = (milliseconds, signal) =>
    new Promise((resolve) => {
        if (signal.aborted) {
            resolve();
            return;
        }

        const timeout = setTimeout(() => {
            signal.removeEventListener("abort", handleAbort);
            resolve();
        }, milliseconds);

        const handleAbort = () => {
            clearTimeout(timeout);
            resolve();
        };

        signal.addEventListener("abort", handleAbort, {
            once: true,
        });
    });

const recoverStaleNotifications = async () => {
    await pool.query(
        `
        UPDATE notification_outbox
        SET
            status = CASE
                WHEN attempt_count >= max_attempts THEN 'failed'
                ELSE 'pending'
            END,
            available_at = NOW(),
            locked_at = NULL,
            locked_by = NULL,
            last_error = COALESCE(
                last_error,
                'Notification worker lock expired before delivery completed.'
            ),
            updated_at = NOW()
        WHERE status = 'processing'
          AND locked_at < NOW() - ($1 * INTERVAL '1 minute');
        `,
        [STALE_LOCK_MINUTES]
    );
};

const claimNextNotification = async (workerId) => {
    const result = await pool.query(
        `
        WITH next_notification AS (
            SELECT id
            FROM notification_outbox
            WHERE status = 'pending'
              AND available_at <= NOW()
              AND attempt_count < max_attempts
            ORDER BY available_at ASC, created_at ASC
            FOR UPDATE SKIP LOCKED
            LIMIT 1
        )
        UPDATE notification_outbox AS notification
        SET
            status = 'processing',
            attempt_count = notification.attempt_count + 1,
            locked_at = NOW(),
            locked_by = $1,
            updated_at = NOW()
        FROM next_notification
        WHERE notification.id = next_notification.id
        RETURNING
            notification.id,
            notification.event_type,
            notification.recipient_email,
            notification.payload,
            notification.attempt_count,
            notification.max_attempts;
        `,
        [workerId]
    );

    return result.rows[0] || null;
};


const startLockHeartbeat = (notification, workerId) => {
    let heartbeatPromise = null;
    let lockState = "owned";

    let interval = null;

    const heartbeat = async () => {
        if (lockState !== "owned") {
            return;
        }

        if (heartbeatPromise) {
            return heartbeatPromise;
        }

        heartbeatPromise = (async () => {
            try {
                const result = await pool.query(
                    `
                    UPDATE notification_outbox
                    SET
                        locked_at = NOW(),
                        updated_at = NOW()
                    WHERE id = $1
                      AND status = 'processing'
                      AND locked_by = $2;
                    `,
                    [notification.id, workerId]
                );

                if (result.rowCount !== 1) {
                    lockState = "lost";
                    clearInterval(interval);

                    console.error(
                        `Notification ${notification.id} lost its processing lock.`
                    );
                }
            } catch (error) {
                lockState = "uncertain";
                clearInterval(interval);

                console.error(
                    `Notification ${notification.id} heartbeat failed:`,
                    error.message
                );
            } finally {
                heartbeatPromise = null;
            }
        })();

        return heartbeatPromise;
    };

    interval = setInterval(
        heartbeat,
        HEARTBEAT_INTERVAL_MS
    );

    return {
        assertOwned: () => {
            if (lockState !== "owned") {
                throw new Error(
                    `Notification processing lock is ${lockState}.`
                );
            }
        },

        stop: async () => {
            clearInterval(interval);

            if (heartbeatPromise) {
                await heartbeatPromise;
            }
        },
    };
};

const markNotificationSent = async (notification, workerId) => {
    const result = await pool.query(
        `
        UPDATE notification_outbox
        SET
            status = 'sent',
            sent_at = NOW(),
            locked_at = NULL,
            locked_by = NULL,
            last_error = NULL,
            updated_at = NOW()
        WHERE id = $1
          AND status = 'processing'
          AND locked_by = $2
          AND locked_at >= NOW() - ($3 * INTERVAL '1 minute')
        RETURNING id;
        `,
        [
            notification.id,
            workerId,
            STALE_LOCK_MINUTES,
        ]
    );

    if (result.rows.length !== 1) {
        throw new Error(
            "The notification was delivered, but its processing lock could not be confirmed."
        );
    }
};

const markNotificationFailed = async (
    notification,
    workerId,
    error
) => {
    const retryDelaySeconds = Math.min(
        BASE_RETRY_DELAY_SECONDS *
            2 ** Math.max(notification.attempt_count - 1, 0),
        MAX_RETRY_DELAY_SECONDS
    );

    const isFinalAttempt =
        notification.attempt_count >= notification.max_attempts;

    const errorMessage = String(
        error?.message || error
    ).slice(0, 4000);

    const result = await pool.query(
        `
        UPDATE notification_outbox
        SET
            status = $3::VARCHAR(20),
            available_at = CASE
            WHEN $3::VARCHAR(20) = 'pending'
                THEN NOW() + ($4 * INTERVAL '1 second')
            ELSE available_at
        END,
            locked_at = NULL,
            locked_by = NULL,
            last_error = $5,
            updated_at = NOW()
        WHERE id = $1
          AND status = 'processing'
          AND locked_by = $2
          AND locked_at >= NOW() - ($6 * INTERVAL '1 minute')
        RETURNING id, status, attempt_count;
        `,
        [
            notification.id,
            workerId,
            isFinalAttempt ? "failed" : "pending",
            retryDelaySeconds,
            errorMessage,
            STALE_LOCK_MINUTES,
        ]
    );

    if (result.rows.length !== 1) {
        throw new Error(
            "The failed notification could not be updated because its processing lock was lost or expired."
        );
    }

    return result.rows[0];
};

const deliverNotification = async (notification, workerId) => {
    const lock = startLockHeartbeat(
        notification,
        workerId
    );

    try {
        try {
            lock.assertOwned();

            const email = renderNotificationEmail({
                eventType: notification.event_type,
                payload: notification.payload,
            });

            lock.assertOwned();

            await sendNotificationEmail({
                to: notification.recipient_email,
                subject: email.subject,
                text: email.text,
                html: email.html,
            });
        } catch (deliveryError) {
            console.error(
                `Notification ${notification.id} (${notification.event_type}) delivery failed:`,
                deliveryError.message
            );

            try {
                lock.assertOwned();

                const updatedNotification = await markNotificationFailed(
                    notification,
                    workerId,
                    deliveryError
                );

                if (updatedNotification.status === "failed") {
                    console.error(
                        `Notification ${notification.id} reached its maximum delivery attempts.`
                    );
                } else {
                    console.log(
                        `Notification ${notification.id} scheduled for retry.`
                    );
                }
            } catch (updateError) {
                console.error(
                    `Could not safely update notification ${notification.id} after delivery failure:`,
                    updateError.message
                );
            }

            return;
        }

        try {
            lock.assertOwned();

            await markNotificationSent(notification, workerId);

            console.log(
                `Notification ${notification.id} (${notification.event_type}) sent successfully.`
            );
        } catch (statusError) {
            console.error(
                `Notification ${notification.id} was accepted by the email provider, but its sent status could not be confirmed:`,
                statusError.message
            );
        }
    } finally {
        await lock.stop();
    }
};


const runWorkerLoop = async (
    workerId,
    shouldContinue,
    signal
) => {
    console.log(
        `Notification worker started (${workerId}).`
    );

    while (shouldContinue()) {
        try {
            await recoverStaleNotifications();

            if (!shouldContinue()) {
                break;
            }

            const notification = await claimNextNotification(workerId);

            if (!notification) {
                await sleep(POLL_INTERVAL_MS, signal);
                continue;
            }

            await deliverNotification(notification, workerId);
        } catch (error) {
            console.error(
                "Notification worker encountered an error:",
                error.message
            );

            await sleep(POLL_INTERVAL_MS, signal);
        }
    }

    console.log(
        `Notification worker stopped (${workerId}).`
    );
};



export const startNotificationWorker = () => {
    if (activeWorker) {
        throw new Error(
            "The notification worker is already running."
        );
    }

    const workerId = `notification-worker-${randomUUID()}`;
    const abortController = new AbortController();

    let shouldContinue = true;

    const workerHandle = {
        stop: async () => {
            if (!shouldContinue) {
                return;
            }

            shouldContinue = false;
            abortController.abort();

            await workerHandle.loopPromise;

            if (activeWorker === workerHandle) {
                activeWorker = null;
            }
        },
    };

    activeWorker = workerHandle;

    workerHandle.loopPromise = runWorkerLoop(
        workerId,
        () => shouldContinue,
        abortController.signal
    ).catch((error) => {
        console.error(
            "Notification worker stopped unexpectedly:",
            error.message
        );
    });

    return workerHandle;
};