BEGIN;

INSERT INTO platform_permissions (code, description)
VALUES (
    'platform.development.manage',
    'Create and update platform development progress.'
)
ON CONFLICT (code) DO NOTHING;

INSERT INTO platform_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM platform_roles r
CROSS JOIN platform_permissions p
WHERE r.code = 'platform_owner'
  AND p.code = 'platform.development.manage'
ON CONFLICT (role_id, permission_id) DO NOTHING;

CREATE TABLE platform_development_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    item_key VARCHAR(100) NOT NULL UNIQUE,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,

    status VARCHAR(30) NOT NULL DEFAULT 'pending'
        CHECK (
            status IN (
                'implemented',
                'in_development',
                'pending',
                'blocked'
            )
        ),

    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_by UUID
        REFERENCES platform_admins(id)
        ON DELETE SET NULL,

    updated_by UUID
        REFERENCES platform_admins(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_platform_development_items_order
ON platform_development_items (is_active, sort_order, title);

INSERT INTO platform_development_items (
    item_key,
    title,
    description,
    status,
    sort_order
)
VALUES
(
    'school_registration',
    'School Registration',
    'School and administrator registration, account creation, and onboarding.',
    'implemented',
    1
),
(
    'staff_authentication',
    'Staff Authentication',
    'Role-based authentication, password security, and protected school resources.',
    'implemented',
    2
),
(
    'subscription_management',
    'Subscription Management',
    'School trials, subscription access control, billing periods, and payment history.',
    'implemented',
    3
),
(
    'payment_integration',
    'Payment Integration',
    'Paystack subscription checkout, payment verification, and payment status handling.',
    'implemented',
    4
),
(
    'platform_administration',
    'Platform Administration',
    'Platform administrators, school management, permissions, activity records, and subscription actions.',
    'implemented',
    5
),
(
    'transactional_notifications',
    'Transactional Notifications',
    'Welcome emails, subscription notifications, and reliable notification delivery.',
    'in_development',
    6
),
(
    'production_deployment',
    'Production Deployment',
    'Production infrastructure, deployment configuration, security hardening, and monitoring.',
    'pending',
    7
)
ON CONFLICT (item_key) DO NOTHING;

COMMIT;
