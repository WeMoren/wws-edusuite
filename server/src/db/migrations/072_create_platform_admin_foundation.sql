
BEGIN;

-- 1. Independent platform administrator accounts
CREATE TABLE platform_admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'suspended')),
    must_change_password BOOLEAN NOT NULL DEFAULT FALSE,
    last_login_at TIMESTAMPTZ,
    password_changed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX uq_platform_admins_email_lower
ON platform_admins (LOWER(email));

-- 2. Independently revocable platform sessions
-- Only a SHA-256 hash of the session token is stored.
CREATE TABLE platform_admin_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL
        REFERENCES platform_admins(id) ON DELETE CASCADE,
    session_token_hash VARCHAR(64) NOT NULL UNIQUE
        CHECK (session_token_hash ~ '^[0-9a-f]{64}$'),
    ip_address INET,
    user_agent TEXT,
    expires_at TIMESTAMPTZ NOT NULL,
    last_used_at TIMESTAMPTZ,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_platform_admin_sessions_admin
ON platform_admin_sessions (admin_id);

CREATE INDEX idx_platform_admin_sessions_active
ON platform_admin_sessions (expires_at)
WHERE revoked_at IS NULL;

-- 3. Platform-specific roles
CREATE TABLE platform_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    is_system BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Platform-specific permissions
CREATE TABLE platform_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(150) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Administrator-role assignments
CREATE TABLE platform_admin_roles (
    admin_id UUID NOT NULL
        REFERENCES platform_admins(id) ON DELETE CASCADE,
    role_id UUID NOT NULL
        REFERENCES platform_roles(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (admin_id, role_id)
);

CREATE INDEX idx_platform_admin_roles_role
ON platform_admin_roles (role_id);

-- 6. Role-permission assignments
CREATE TABLE platform_role_permissions (
    role_id UUID NOT NULL
        REFERENCES platform_roles(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL
        REFERENCES platform_permissions(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (role_id, permission_id)
);

CREATE INDEX idx_platform_role_permissions_permission
ON platform_role_permissions (permission_id);

COMMIT;
