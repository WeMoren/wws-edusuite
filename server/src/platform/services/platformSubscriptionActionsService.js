import pool from "../../config/db.js";
import { enqueueNotification } from "../../services/notificationService.js";

const TRIAL_EXTENSION_LIMIT = 14;
const GRACE_EXTENSION_LIMIT = 7;

const DEFAULT_TRIAL_EXTENSION_DAYS = 7;
const DEFAULT_GRACE_EXTENSION_DAYS = 3;

const isValidDays = (value) =>
    Number.isInteger(value) && value > 0;

const requireReason = (value) => {
    if (typeof value !== "string" || !value.trim()) {
        throw new Error("A reason is required for this subscription action.");
    }

    return value.trim();
};

const requireUuid = (value, fieldName) => {
    if (
        typeof value !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
    ) {
        throw new Error(`A valid ${fieldName} is required.`);
    }

    return value;
};

const beginTransaction = async () => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");
        return client;
    } catch (error) {
        client.release();
        throw error;
    }
};

const rollbackSafely = async (client) => {
    try {
        await client.query("ROLLBACK");
    } catch {
        // Preserve the original error.
    }
};

const lockSchoolSubscription = async (client, schoolId) => {
    const result = await client.query(
        `
        SELECT
            sub.id,
            sub.school_id,
            sub.status,
            sub.trial_start,
            sub.trial_end,
            sub.trial_grace_extension_days,
            sub.start_date,
            sub.end_date,
            sub.grace_period_end,
            sub.billing_period,
            sub.price_per_student,
            sub.active_student_count,
            sub.amount,
            sub.currency,
            school.name AS school_name
        FROM subscriptions sub
        INNER JOIN schools school
            ON school.id = sub.school_id
        WHERE sub.school_id = $1
        FOR UPDATE OF sub;
        `,
        [schoolId]
    );

    if (result.rows.length !== 1) {
        throw new Error("The school's subscription could not be found.");
    }

    return result.rows[0];
};

const getActivePrincipals = async (client, schoolId) => {
    const result = await client.query(
        `
        SELECT DISTINCT
            user_account.id,
            user_account.first_name,
            user_account.last_name,
            user_account.email
        FROM users user_account
        INNER JOIN user_roles
            ON user_roles.user_id = user_account.id
        INNER JOIN roles
            ON roles.id = user_roles.role_id
        WHERE user_account.school_id = $1
          AND user_account.status = 'active'
          AND roles.name = 'Principal'
        ORDER BY user_account.email;
        `,
        [schoolId]
    );

    return result.rows;
};

const insertAuditRecord = async (
    client,
    {
        subscription,
        platformAdminId,
        action,
        previousValues,
        newValues,
        reason,
        ipAddress,
        userAgent,
    }
) => {
    const result = await client.query(
        `
        INSERT INTO platform_subscription_action_audit (
            school_id,
            school_name,
            subscription_id,
            platform_admin_id,
            action,
            previous_values,
            new_values,
            reason,
            ip_address,
            user_agent
        )
        VALUES (
            $1,
            $2,
            $3,
            $4,
            $5,
            $6::JSONB,
            $7::JSONB,
            $8,
            $9,
            $10
        )
        RETURNING id, created_at;
        `,
        [
            subscription.school_id,
            subscription.school_name,
            subscription.id,
            platformAdminId,
            action,
            JSON.stringify(previousValues),
            JSON.stringify(newValues),
            reason,
            ipAddress || null,
            userAgent || null,
        ]
    );

    if (result.rows.length !== 1) {
        throw new Error("The subscription action audit record was not created.");
    }

    return result.rows[0];
};

const enqueuePrincipalNotifications = async (
    client,
    {
        subscription,
        principals,
        eventType,
        eventKey,
        payload,
    }
) => {
    for (const principal of principals) {
        await enqueueNotification(client, {
            schoolId: subscription.school_id,
            eventType,
            eventKey,
            payload: {
                ...payload,
                recipientName:
                    `${principal.first_name} ${principal.last_name}`.trim(),
                schoolName: subscription.school_name,
            },
        });
    }
};

const getPreviousExtensionDays = async (
    client,
    subscriptionId,
    action,
    graceType = null
) => {
    const result = await client.query(
        `
        SELECT
            COALESCE(
                SUM((new_values->>'added_days')::INTEGER),
                0
            )::INTEGER AS total_added_days
        FROM platform_subscription_action_audit
        WHERE subscription_id = $1
          AND action = $2
          AND (
              $3::TEXT IS NULL
              OR new_values->>'grace_type' = $3
          );
        `,
        [subscriptionId, action, graceType]
    );

    return result.rows[0].total_added_days;
};

export const extendTrialSubscription = async ({
    schoolId,
    platformAdminId,
    addedDays = DEFAULT_TRIAL_EXTENSION_DAYS,
    reason,
    ipAddress = null,
    userAgent = null,
}) => {
    requireUuid(schoolId, "school ID");
    requireUuid(platformAdminId, "platform administrator ID");
    requireReason(reason);

    if (
        !isValidDays(addedDays) ||
        addedDays > TRIAL_EXTENSION_LIMIT
    ) {
        throw new Error(
            `Trial extensions must be between 1 and ${TRIAL_EXTENSION_LIMIT} days.`
        );
    }

    const client = await beginTransaction();

    try {
        const subscription = await lockSchoolSubscription(client, schoolId);

        if (subscription.status !== "trial" || !subscription.trial_end) {
            throw new Error(
                "Only a subscription with an existing trial period can be extended."
            );
        }

        const previousAddedDays = await getPreviousExtensionDays(
            client,
            subscription.id,
            "trial_extended"
        );

        if (previousAddedDays + addedDays > TRIAL_EXTENSION_LIMIT) {
            throw new Error(
                `The cumulative trial extension cannot exceed ${TRIAL_EXTENSION_LIMIT} days.`
            );
        }

        const updateResult = await client.query(
            `
            UPDATE subscriptions
            SET
                trial_end = trial_end + ($2 * INTERVAL '1 day'),
                updated_at = NOW()
            WHERE id = $1
              AND status = 'trial'
            RETURNING trial_end;
            `,
            [subscription.id, addedDays]
        );

        if (updateResult.rows.length !== 1) {
            throw new Error("The trial deadline could not be extended.");
        }

        const newDeadline = updateResult.rows[0].trial_end;

        const audit = await insertAuditRecord(client, {
            subscription,
            platformAdminId,
            action: "trial_extended",
            previousValues: {
                trial_end: subscription.trial_end,
                status: subscription.status,
            },
            newValues: {
                trial_end: newDeadline,
                status: subscription.status,
                added_days: addedDays,
                cumulative_added_days: previousAddedDays + addedDays,
            },
            reason,
            ipAddress,
            userAgent,
        });

        const principals = await getActivePrincipals(client, schoolId);

        await enqueuePrincipalNotifications(client, {
            subscription,
            principals,
            eventType: "trial_extended",
            eventKey: `trial-extended:${audit.id}`,
            payload: {
                addedDays,
                previousDeadline: subscription.trial_end,
                newDeadline,
            },
        });

        await client.query("COMMIT");

        return {
            subscriptionId: subscription.id,
            schoolId,
            addedDays,
            cumulativeAddedDays: previousAddedDays + addedDays,
            previousDeadline: subscription.trial_end,
            newDeadline,
            notificationRecipients: principals.length,
            auditId: audit.id,
        };
    } catch (error) {
        await rollbackSafely(client);
        throw error;
    } finally {
        client.release();
    }
};

export const extendSubscriptionGracePeriod = async ({
    schoolId,
    platformAdminId,
    addedDays = DEFAULT_GRACE_EXTENSION_DAYS,
    reason,
    ipAddress = null,
    userAgent = null,
}) => {
    requireUuid(schoolId, "school ID");
    requireUuid(platformAdminId, "platform administrator ID");
    requireReason(reason);

    if (
        !isValidDays(addedDays) ||
        addedDays > GRACE_EXTENSION_LIMIT
    ) {
        throw new Error(
            `Grace-period extensions must be between 1 and ${GRACE_EXTENSION_LIMIT} days.`
        );
    }

    const client = await beginTransaction();

    try {
        const subscription = await lockSchoolSubscription(client, schoolId);

        let graceType;
        let previousDeadline;
        let newDeadline;
        let cumulativeAddedDays;

        if (subscription.status === "trial") {
            if (!subscription.trial_end) {
                throw new Error(
                    "The trial deadline is unavailable for grace-period extension."
                );
            }

            graceType = "trial";

            const settingsResult = await client.query(
                `
                SELECT grace_period_days
                FROM platform_billing_settings
                WHERE singleton = TRUE;
                `
            );

            if (settingsResult.rows.length !== 1) {
                throw new Error("Subscription billing settings are unavailable.");
            }

            const previousAddedDays = await getPreviousExtensionDays(
                client,
                subscription.id,
                "grace_period_extended",
                graceType
            );

            cumulativeAddedDays = previousAddedDays + addedDays;

            if (cumulativeAddedDays > GRACE_EXTENSION_LIMIT) {
                throw new Error(
                    `The cumulative trial grace extension cannot exceed ${GRACE_EXTENSION_LIMIT} days.`
                );
            }

                        const updateResult = await client.query(
                `
                UPDATE subscriptions
                SET
                    trial_grace_extension_days =
                        trial_grace_extension_days + $2,
                    updated_at = NOW()
                FROM platform_billing_settings settings
                WHERE subscriptions.id = $1
                  AND subscriptions.status = 'trial'
                  AND settings.singleton = TRUE
                RETURNING
                    subscriptions.trial_end + (
                        (
                            settings.grace_period_days
                            + subscriptions.trial_grace_extension_days
                        ) * INTERVAL '1 day'
                    ) AS effective_grace_period_end;
                `,
                [subscription.id, addedDays]
            );

            if (updateResult.rows.length !== 1) {
                throw new Error(
                    "The trial grace-period deadline could not be extended."
                );
            }

            newDeadline = updateResult.rows[0].effective_grace_period_end;

            const oldDeadlineResult = await client.query(
                `
                SELECT
                    trial_end + (
                        (
                            settings.grace_period_days
                            + $2
                        ) * INTERVAL '1 day'
                    ) AS previous_effective_grace_period_end
                FROM subscriptions
                CROSS JOIN platform_billing_settings settings
                WHERE subscriptions.id = $1
                  AND settings.singleton = TRUE;
                `,
                [subscription.id, subscription.trial_grace_extension_days]
            );

            if (oldDeadlineResult.rows.length !== 1) {
                throw new Error(
                    "The previous trial grace-period deadline could not be determined."
                );
            }

            previousDeadline =
                oldDeadlineResult.rows[0].previous_effective_grace_period_end;
        } else if (
            ["active", "expired"].includes(subscription.status)
        ) {
            graceType = "paid";

            if (!subscription.grace_period_end) {
                throw new Error(
                    "The paid subscription grace-period deadline is unavailable."
                );
            }

            const previousAddedDays = await getPreviousExtensionDays(
                client,
                subscription.id,
                "grace_period_extended",
                graceType
            );

            cumulativeAddedDays = previousAddedDays + addedDays;

            if (cumulativeAddedDays > GRACE_EXTENSION_LIMIT) {
                throw new Error(
                    `The cumulative paid grace extension cannot exceed ${GRACE_EXTENSION_LIMIT} days.`
                );
            }

            previousDeadline = subscription.grace_period_end;

            const updateResult = await client.query(
                `
                UPDATE subscriptions
                SET
                    grace_period_end =
                        grace_period_end + ($2 * INTERVAL '1 day'),
                    updated_at = NOW()
                WHERE id = $1
                  AND status IN ('active', 'expired')
                RETURNING grace_period_end;
                `,
                [subscription.id, addedDays]
            );

            if (updateResult.rows.length !== 1) {
                throw new Error(
                    "The paid grace-period deadline could not be extended."
                );
            }

            newDeadline = updateResult.rows[0].grace_period_end;
        } else {
            throw new Error(
                "This subscription status does not support grace-period extension."
            );
        }

        const audit = await insertAuditRecord(client, {
            subscription,
            platformAdminId,
            action: "grace_period_extended",
            previousValues: {
                grace_type: graceType,
                grace_period_end: previousDeadline,
                status: subscription.status,
            },
            newValues: {
                grace_type: graceType,
                grace_period_end: newDeadline,
                status: subscription.status,
                added_days: addedDays,
                cumulative_added_days: cumulativeAddedDays,
            },
            reason,
            ipAddress,
            userAgent,
        });

        const principals = await getActivePrincipals(client, schoolId);

        await enqueuePrincipalNotifications(client, {
            subscription,
            principals,
            eventType: "grace_period_extended",
            eventKey: `grace-period-extended:${audit.id}`,
            payload: {
                addedDays,
                previousDeadline,
                newDeadline,
            },
        });

        await client.query("COMMIT");

        return {
            subscriptionId: subscription.id,
            schoolId,
            graceType,
            addedDays,
            cumulativeAddedDays,
            previousDeadline,
            newDeadline,
            notificationRecipients: principals.length,
            auditId: audit.id,
        };
    } catch (error) {
        await rollbackSafely(client);
        throw error;
    } finally {
        client.release();
    }
};

export const activateSubscription = async ({
    schoolId,
    platformAdminId,
    reason,
    ipAddress = null,
    userAgent = null,
}) => {
    requireUuid(schoolId, "school ID");
    requireUuid(platformAdminId, "platform administrator ID");
    requireReason(reason);

    const client = await beginTransaction();

    try {
        const subscription = await lockSchoolSubscription(client, schoolId);

        if (
            !["trial", "active", "expired"].includes(
                subscription.status
            )
        ) {
            throw new Error(
                "This subscription cannot currently be activated."
            );
        }

        const settingsResult = await client.query(
            `
            SELECT
                minimum_annual_amount,
                grace_period_days
            FROM platform_billing_settings
            WHERE singleton = TRUE;
            `
        );

        const planResult = await client.query(
            `
            SELECT
                id,
                price_per_student,
                billing_period,
                currency
            FROM subscription_plans
            WHERE is_active = TRUE;
            `
        );

        if (
            settingsResult.rows.length !== 1 ||
            planResult.rows.length !== 1
        ) {
            throw new Error(
                "Subscription billing configuration is unavailable."
            );
        }

        const sessionResult = await client.query(
            `
            SELECT id
            FROM academic_sessions
            WHERE school_id = $1
              AND is_current = TRUE
            LIMIT 1;
            `,
            [schoolId]
        );

        if (sessionResult.rows.length !== 1) {
            throw new Error(
                "Set a current academic session before activating the subscription."
            );
        }

        const studentResult = await client.query(
            `
            SELECT COUNT(DISTINCT student.id)::INTEGER AS active_student_count
            FROM students student
            INNER JOIN student_enrollments enrollment
                ON enrollment.student_id = student.id
               AND enrollment.school_id = student.school_id
            INNER JOIN academic_sessions academic_session
                ON academic_session.id = enrollment.academic_session_id
               AND academic_session.school_id = enrollment.school_id
            WHERE student.school_id = $1
              AND enrollment.academic_session_id = $2
              AND academic_session.is_current = TRUE
              AND student.status = 'active'
              AND enrollment.status = 'active';
            `,
            [schoolId, sessionResult.rows[0].id]
        );

        const settings = settingsResult.rows[0];
        const plan = planResult.rows[0];
        const activeStudentCount =
            studentResult.rows[0].active_student_count;

        const pricePerStudent = Number(plan.price_per_student);
        const amount = Math.round(
            Math.max(
                activeStudentCount * pricePerStudent,
                Number(settings.minimum_annual_amount)
            ) * 100
        ) / 100;

        const amountInKobo = Math.round(amount * 100);

        if (
            !Number.isSafeInteger(amountInKobo) ||
            amountInKobo <= 0 ||
            plan.currency !== "NGN" ||
            plan.billing_period !== "annual"
        ) {
            throw new Error(
                "The calculated subscription amount or billing configuration is invalid."
            );
        }

        const updateResult = await client.query(
            `
            WITH renewal AS (
                SELECT
                    CASE
                        WHEN status = 'active'
                         AND end_date > NOW()
                        THEN end_date
                        ELSE NOW()
                    END AS renewal_start
                FROM subscriptions
                WHERE id = $1
                  AND school_id = $2
            )
            UPDATE subscriptions AS subscription
            SET
                status = 'active',
                billing_period = 'annual',
                price_per_student = $3,
                active_student_count = $4,
                amount = $5,
                currency = $6,
                start_date = renewal.renewal_start,
                end_date = renewal.renewal_start + INTERVAL '1 year',
                grace_period_end =
                    renewal.renewal_start
                    + INTERVAL '1 year'
                    + ($7 * INTERVAL '1 day'),
                updated_at = NOW()
            FROM renewal
            WHERE subscription.id = $1
              AND subscription.school_id = $2
            RETURNING
                subscription.status,
                subscription.start_date,
                subscription.end_date,
                subscription.grace_period_end,
                subscription.active_student_count,
                subscription.price_per_student,
                subscription.amount,
                subscription.currency;
            `,
            [
                subscription.id,
                schoolId,
                pricePerStudent,
                activeStudentCount,
                amount,
                plan.currency,
                settings.grace_period_days,
            ]
        );

        if (updateResult.rows.length !== 1) {
            throw new Error(
                "The subscription could not be activated."
            );
        }

        const activatedSubscription = updateResult.rows[0];

        const audit = await insertAuditRecord(client, {
            subscription,
            platformAdminId,
            action: "subscription_activated",
            previousValues: {
                status: subscription.status,
                start_date: subscription.start_date,
                end_date: subscription.end_date,
                grace_period_end: subscription.grace_period_end,
                amount: subscription.amount,
                currency: subscription.currency,
            },
            newValues: {
                activation_type: "manual",
                status: activatedSubscription.status,
                billing_period: "annual",
                start_date: activatedSubscription.start_date,
                end_date: activatedSubscription.end_date,
                grace_period_end: activatedSubscription.grace_period_end,
                active_student_count:
                    activatedSubscription.active_student_count,
                price_per_student:
                    Number(activatedSubscription.price_per_student),
                amount: Number(activatedSubscription.amount),
                currency: activatedSubscription.currency,
            },
            reason,
            ipAddress,
            userAgent,
        });

        const principals = await getActivePrincipals(client, schoolId);

        await enqueuePrincipalNotifications(client, {
            subscription,
            principals,
            eventType: "subscription_activated",
            eventKey: `subscription-activated:${audit.id}`,
            payload: {
                activationType: "manual",
                startDate: activatedSubscription.start_date,
                endDate: activatedSubscription.end_date,
            },
        });

        await client.query("COMMIT");

        return {
            subscriptionId: subscription.id,
            schoolId,
            status: activatedSubscription.status,
            activationType: "manual",
            startDate: activatedSubscription.start_date,
            endDate: activatedSubscription.end_date,
            gracePeriodEnd: activatedSubscription.grace_period_end,
            activeStudentCount:
                activatedSubscription.active_student_count,
            amount: Number(activatedSubscription.amount),
            currency: activatedSubscription.currency,
            notificationRecipients: principals.length,
            auditId: audit.id,
        };
    } catch (error) {
        await rollbackSafely(client);
        throw error;
    } finally {
        client.release();
    }
};
