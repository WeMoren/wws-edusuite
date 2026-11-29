import { createHash } from "node:crypto";

const SUPPORTED_EVENT_TYPES = [
    "school_welcome",
    "trial_extended",
    "grace_period_extended",
    "subscription_activated",
    "payment_confirmed",
];

const MAX_EVENT_KEY_LENGTH = 222;

const isPlainObject = (value) =>
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.getPrototypeOf(value) === Object.prototype;

const requireText = (value, fieldName) => {
    if (typeof value !== "string" || !value.trim()) {
        throw new Error(`A valid ${fieldName} is required.`);
    }

    return value.trim();
};


const assertSafePayload = (
    value,
    path = "payload",
    ancestors = new Set()
) => {
    if (
        value === null ||
        typeof value === "string" ||
        typeof value === "boolean"
    ) {
        return;
    }

    if (typeof value === "number") {
        if (!Number.isFinite(value)) {
            throw new Error(
                `Notification payload contains an invalid number (${path}).`
            );
        }

        return;
    }

    if (typeof value !== "object") {
        throw new Error(
            `Notification payload contains an unsupported value (${path}).`
        );
    }

    if (ancestors.has(value)) {
        throw new Error(
            `Notification payload contains a circular reference (${path}).`
        );
    }

    if (
        !Array.isArray(value) &&
        Object.getPrototypeOf(value) !== Object.prototype
    ) {
        throw new Error(
            `Notification payload contains an unsupported object (${path}).`
        );
    }

    ancestors.add(value);

    if (Array.isArray(value)) {
        value.forEach((item, index) => {
            assertSafePayload(
                item,
                `${path}[${index}]`,
                ancestors
            );
        });
    } else {
        const sensitiveKeyPattern =
            /(password|passwd|token|secret|api[_-]?key|authorization|cookie|credential|private[_-]?key|session)/i;

        for (const [key, nestedValue] of Object.entries(value)) {
            if (sensitiveKeyPattern.test(key)) {
                throw new Error(
                    `Sensitive data cannot be stored in notification payloads (${path}.${key}).`
                );
            }

            assertSafePayload(
                nestedValue,
                `${path}.${key}`,
                ancestors
            );
        }
    }

    ancestors.delete(value);
};

const createRecipientEventKey = (eventKey, recipientEmail) => {
    const normalizedEmail = recipientEmail.trim().toLowerCase();

    const recipientHash = createHash("sha256")
        .update(normalizedEmail)
        .digest("hex")
        .slice(0, 32);

    return `${eventKey}:${recipientHash}`;
};

export const enqueueNotification = async (
    client,
    {
        schoolId = null,
        eventType,
        eventKey,
        recipientEmail,
        payload = {},
    } = {}
) => {
    if (!client || typeof client.query !== "function") {
        throw new Error(
            "An active PostgreSQL transaction client is required."
        );
    }

    if (!SUPPORTED_EVENT_TYPES.includes(eventType)) {
        throw new Error(
            `Unsupported notification event type: ${eventType}`
        );
    }

    const normalizedEventKey = requireText(
        eventKey,
        "notification event key"
    );

    if (normalizedEventKey.length > MAX_EVENT_KEY_LENGTH) {
        throw new Error(
            `The notification event key cannot exceed ${MAX_EVENT_KEY_LENGTH} characters.`
        );
    }

    const normalizedRecipientEmail = requireText(
        recipientEmail,
        "notification recipient email"
    );

    if (
        normalizedRecipientEmail.length > 255 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedRecipientEmail)
    ) {
        throw new Error("A valid notification recipient email is required.");
    }

    if (!isPlainObject(payload)) {
        throw new Error("The notification payload must be a plain object.");
    }

    assertSafePayload(payload);

    let serializedPayload;

    try {
        serializedPayload = JSON.stringify(payload);
    } catch {
        throw new Error(
            "The notification payload must contain valid JSON-compatible data."
        );
    }

    if (serializedPayload === undefined) {
        throw new Error(
            "The notification payload must contain valid JSON-compatible data."
        );
    }

    const normalizedSchoolId =
        schoolId === null
            ? null
            : requireText(schoolId, "school ID");

    const scopedEventKey = createRecipientEventKey(
        normalizedEventKey,
        normalizedRecipientEmail
    );

    const result = await client.query(
        `
        INSERT INTO notification_outbox (
            school_id,
            event_type,
            event_key,
            recipient_email,
            payload
        )
        VALUES ($1, $2, $3, $4, $5::JSONB)
        ON CONFLICT (event_key) DO NOTHING
        RETURNING
            id,
            event_type,
            event_key,
            recipient_email,
            status,
            created_at;
        `,
        [
            normalizedSchoolId,
            eventType,
            scopedEventKey,
            normalizedRecipientEmail,
            serializedPayload,
        ]
    );

    if (result.rows.length === 1) {
        return {
            enqueued: true,
            duplicate: false,
            notification: result.rows[0],
        };
    }

    const existingResult = await client.query(
        `
        SELECT
            id,
            event_type,
            event_key,
            recipient_email,
            status,
            created_at
        FROM notification_outbox
        WHERE event_key = $1;
        `,
        [scopedEventKey]
    );

    if (existingResult.rows.length !== 1) {
        throw new Error(
            "The existing notification could not be retrieved after a duplicate insert."
        );
    }

    const existingNotification = existingResult.rows[0];

    if (
        existingNotification.event_type !== eventType ||
        existingNotification.recipient_email.toLowerCase() !==
            normalizedRecipientEmail.toLowerCase()
    ) {
        throw new Error(
            "The notification event key conflicts with a different notification."
        );
    }

    return {
        enqueued: false,
        duplicate: true,
        notification: existingNotification,
    };
};
