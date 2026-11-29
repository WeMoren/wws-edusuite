
import crypto from "crypto";
import jwt from "jsonwebtoken";
import pool from "../../config/db.js";

const PLATFORM_SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
const PLATFORM_SESSION_DURATION = "8h";
const PLATFORM_JWT_ISSUER = "wws-edusuite-platform";
const PLATFORM_JWT_AUDIENCE = "wws-edusuite-platform-admin";

const getPlatformJwtSecret = () => {
    const secret = process.env.PLATFORM_JWT_SECRET;

    if (!secret || secret.length < 64) {
        throw new Error(
            "PLATFORM_JWT_SECRET must be configured with at least 64 characters."
        );
    }

    return secret;
};

const hashSessionToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};

export const createPlatformSession = async ({
    adminId,
    ipAddress,
    userAgent,
}) => {
    const sessionId = crypto.randomUUID();

    const token = jwt.sign(
        {
            adminId,
            sessionId,
        },
        getPlatformJwtSecret(),
        {
            expiresIn: PLATFORM_SESSION_DURATION,
            issuer: PLATFORM_JWT_ISSUER,
            audience: PLATFORM_JWT_AUDIENCE,
        }
    );

    const tokenHash = hashSessionToken(token);

    const expiresAt = new Date(
        Date.now() + PLATFORM_SESSION_DURATION_MS
    );

    await pool.query(
        `INSERT INTO platform_admin_sessions (
            id,
            admin_id,
            session_token_hash,
            ip_address,
            user_agent,
            expires_at
        )
        VALUES ($1, $2, $3, $4, $5, $6)`,
        [
            sessionId,
            adminId,
            tokenHash,
            ipAddress || null,
            userAgent || null,
            expiresAt,
        ]
    );

    return {
        token,
        expiresAt,
    };
};

export const validatePlatformSession = async (token) => {
    if (!token) {
        return null;
    }

    let decoded;

    try {
        decoded = jwt.verify(
            token,
            getPlatformJwtSecret(),
            {   algorithms: ["HS256"],
                issuer: PLATFORM_JWT_ISSUER,
                audience: PLATFORM_JWT_AUDIENCE,
            }
        );
    } catch {
        return null;
    }

    if (
        typeof decoded !== "object" ||
        typeof decoded.adminId !== "string" ||
        typeof decoded.sessionId !== "string"
    ) {
        return null;
    }

    const tokenHash = hashSessionToken(token);

    const result = await pool.query(
        `SELECT
            a.id,
            a.first_name,
            a.last_name,
            a.email,
            a.must_change_password,
            s.id AS session_id,
            COALESCE(
                ARRAY_AGG(DISTINCT r.code::text)
                    FILTER (WHERE r.code IS NOT NULL),
                ARRAY[]::text[]
            ) AS roles,
            COALESCE(
                ARRAY_AGG(DISTINCT p.code::text)
                    FILTER (WHERE p.code IS NOT NULL),
                ARRAY[]::text[]
            ) AS permissions
        FROM platform_admin_sessions s
        INNER JOIN platform_admins a
            ON a.id = s.admin_id
        LEFT JOIN platform_admin_roles ar
            ON ar.admin_id = a.id
        LEFT JOIN platform_roles r
            ON r.id = ar.role_id
        LEFT JOIN platform_role_permissions rp
            ON rp.role_id = r.id
        LEFT JOIN platform_permissions p
            ON p.id = rp.permission_id
        WHERE s.id = $1
          AND s.admin_id = $2
          AND s.session_token_hash = $3
          AND s.revoked_at IS NULL
          AND s.expires_at > NOW()
          AND a.status = 'active'
        GROUP BY a.id, s.id`,
        [
            decoded.sessionId,
            decoded.adminId,
            tokenHash,
        ]
    );

    if (result.rows.length === 0) {
        return null;
    }

    await pool.query(
        `UPDATE platform_admin_sessions
         SET last_used_at = NOW()
         WHERE id = $1
           AND revoked_at IS NULL`,
        [decoded.sessionId]
    );

    const admin = result.rows[0];

    return {
        id: admin.id,
        firstName: admin.first_name,
        lastName: admin.last_name,
        email: admin.email,
        mustChangePassword: admin.must_change_password,
        sessionId: admin.session_id,
        roles: admin.roles,
        permissions: admin.permissions,
    };
};

export const revokePlatformSession = async (token) => {
    if (!token) {
        return;
    }

    const tokenHash = hashSessionToken(token);

    await pool.query(
        `UPDATE platform_admin_sessions
         SET revoked_at = NOW()
         WHERE session_token_hash = $1
           AND revoked_at IS NULL`,
        [tokenHash]
    );
};


export const revokeAllPlatformAdminSessions = async (
    adminId,
    client = pool
) => {
    await client.query(
        `UPDATE platform_admin_sessions
         SET revoked_at = NOW()
         WHERE admin_id = $1
           AND revoked_at IS NULL`,
        [adminId]
    );
};