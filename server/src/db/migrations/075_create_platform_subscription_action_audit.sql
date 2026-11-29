BEGIN;

CREATE TABLE platform_subscription_action_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    school_id UUID
        REFERENCES schools(id)
        ON DELETE SET NULL,

    school_name VARCHAR(255) NOT NULL,

    subscription_id UUID NOT NULL
        REFERENCES subscriptions(id)
        ON DELETE RESTRICT,

    platform_admin_id UUID NOT NULL
        REFERENCES platform_admins(id)
        ON DELETE RESTRICT,

    action VARCHAR(50) NOT NULL
        CHECK (
            action IN (
                'trial_extended',
                'grace_period_extended',
                'subscription_activated',
                'subscription_suspended'
            )
        ),

    previous_values JSONB NOT NULL DEFAULT '{}'::JSONB,
    new_values JSONB NOT NULL DEFAULT '{}'::JSONB,

    reason TEXT NOT NULL
        CHECK (LENGTH(TRIM(reason)) > 0),

    ip_address INET,
    user_agent TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_platform_subscription_audit_school
ON platform_subscription_action_audit (school_id, created_at DESC);

CREATE INDEX idx_platform_subscription_audit_subscription
ON platform_subscription_action_audit (subscription_id, created_at DESC);

CREATE INDEX idx_platform_subscription_audit_admin
ON platform_subscription_action_audit (platform_admin_id, created_at DESC);

CREATE INDEX idx_platform_subscription_audit_action
ON platform_subscription_action_audit (action, created_at DESC);

COMMIT;