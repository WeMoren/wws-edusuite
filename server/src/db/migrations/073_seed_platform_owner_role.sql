BEGIN;

INSERT INTO platform_roles (code, name, description, is_system)
VALUES (
    'platform_owner',
    'Platform Owner',
    'Full administrative access to the WWS-EduSuite platform.',
    TRUE
)
ON CONFLICT (code) DO NOTHING;

INSERT INTO platform_permissions (code, description)
VALUES
    ('platform.dashboard.view', 'View the platform dashboard.'),
    ('platform.schools.view', 'View registered schools and school details.'),
    ('platform.schools.manage', 'Manage school records and settings.'),
    ('platform.schools.suspend', 'Suspend and reactivate schools.'),
    ('platform.users.view', 'View platform-wide users.'),
    ('platform.school_users.view', 'View users belonging to individual schools.'),
    ('platform.school_activity.view', 'View school activity records.'),
    ('platform.activity.view', 'View platform activity records.'),
    ('platform.audit.view', 'View platform security and administrative audit logs.'),
    ('platform.system_health.view', 'View platform system health information.'),
    ('platform.subscriptions.view', 'View school subscriptions.'),
    ('platform.subscriptions.manage', 'Manage school subscriptions.'),
    ('platform.development.view', 'View platform development status.'),
    ('platform.admins.manage', 'Manage platform administrator accounts and roles.'),
    ('platform.billing_settings.manage', 'Manage platform billing settings.'),
    ('platform.communications.manage', 'Manage platform communications and campaigns.')
ON CONFLICT (code) DO NOTHING;

INSERT INTO platform_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM platform_roles r
CROSS JOIN platform_permissions p
WHERE r.code = 'platform_owner'
ON CONFLICT (role_id, permission_id) DO NOTHING;

COMMIT;