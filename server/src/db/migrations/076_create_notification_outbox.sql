BEGIN;

CREATE TABLE notification_outbox (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    school_id UUID
        REFERENCES schools(id)
        ON DELETE SET NULL,

    event_type VARCHAR(60) NOT NULL
        CHECK (
            event_type IN (
                'school_welcome',
                'trial_extended',
                'grace_period_extended',
                'subscription_activated',
                'payment_confirmed'
            )
        ),

    event_key VARCHAR(255) NOT NULL UNIQUE,

    recipient_email VARCHAR(255) NOT NULL
        CHECK (LENGTH(TRIM(recipient_email)) > 0),

    payload JSONB NOT NULL DEFAULT '{}'::JSONB
        CHECK (jsonb_typeof(payload) = 'object'),

    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (
            status IN (
                'pending',
                'processing',
                'sent',
                'failed'
            )
        ),

    attempt_count INTEGER NOT NULL DEFAULT 0
        CHECK (attempt_count >= 0),

    max_attempts INTEGER NOT NULL DEFAULT 5
        CHECK (max_attempts > 0),

    available_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    locked_at TIMESTAMPTZ,
    locked_by VARCHAR(100),

    last_error TEXT,

    sent_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- Efficiently find notifications ready for delivery.
CREATE INDEX idx_notification_outbox_pending
ON notification_outbox (available_at, created_at)
WHERE status = 'pending';

-- Find notifications abandoned by workers after a crash.
CREATE INDEX idx_notification_outbox_processing
ON notification_outbox (locked_at)
WHERE status = 'processing';

-- Support school-specific notification history.
CREATE INDEX idx_notification_outbox_school
ON notification_outbox (school_id, created_at DESC);

COMMIT;
