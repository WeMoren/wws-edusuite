
import argon2 from "argon2";
import pool from "../../config/db.js";
import {
    createPlatformSession,
    validatePlatformSession,
    revokePlatformSession,
    revokeAllPlatformAdminSessions,
} from "../services/platformSessionService.js";
import {
    PLATFORM_SESSION_COOKIE,
} from "../middleware/platformAuthMiddleware.js";

const PLATFORM_SESSION_MAX_AGE = 8 * 60 * 60 * 1000;

const getPlatformCookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/platform",
    maxAge: PLATFORM_SESSION_MAX_AGE,
});

const getPlatformClearCookieOptions = () => {
    const {
        maxAge,
        ...cookieOptions
    } = getPlatformCookieOptions();

    return cookieOptions;
};

const getPlatformAdminResponse = (admin) => ({
    id: admin.id,
    firstName: admin.firstName,
    lastName: admin.lastName,
    email: admin.email,
    roles: admin.roles,
    permissions: admin.permissions,
    mustChangePassword: admin.mustChangePassword,
});

export const loginPlatformAdmin = async (req, res) => {
    const { email, password } = req.body;

    if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        !email.trim() ||
        !password
    ) {
        return res.status(400).json({
            message: "Email and password are required.",
        });
    }

    try {
        const normalizedEmail = email.trim().toLowerCase();

        const result = await pool.query(
            `SELECT id, password_hash
             FROM platform_admins
             WHERE LOWER(email) = $1
               AND status = 'active'
             LIMIT 1`,
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password.",
            });
        }

        const admin = result.rows[0];

        const passwordMatches = await argon2.verify(
            admin.password_hash,
            password
        );

        if (!passwordMatches) {
            return res.status(401).json({
                message: "Invalid email or password.",
            });
        }

        const session = await createPlatformSession({
            adminId: admin.id,
            ipAddress: req.ip,
            userAgent: req.get("user-agent"),
        });

        const authenticatedAdmin = await validatePlatformSession(
            session.token
        );

        if (!authenticatedAdmin) {
            return res.status(500).json({
                message: "Unable to establish your platform session.",
            });
        }

        await pool.query(
            `UPDATE platform_admins
             SET last_login_at = NOW(),
                 updated_at = NOW()
             WHERE id = $1`,
            [admin.id]
        );

        res.cookie(
            PLATFORM_SESSION_COOKIE,
            session.token,
            getPlatformCookieOptions()
        );

        return res.status(200).json({
            message: "Platform login successful.",
            admin: getPlatformAdminResponse(authenticatedAdmin),
            expiresAt: session.expiresAt,
        });
    } catch (error) {
        console.error(
            "Platform administrator login failed:",
            error.message
        );

        return res.status(500).json({
            message: "Unable to complete platform login. Please try again.",
        });
    }
};



export const changePlatformAdminPassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body || {};

    if (
        typeof currentPassword !== "string" ||
        typeof newPassword !== "string" ||
        !currentPassword ||
        !newPassword
    ) {
        return res.status(400).json({
            message: "Current password and new password are required.",
        });
    }

    if (currentPassword === newPassword) {
        return res.status(400).json({
            message: "Your new password must be different from your current password.",
        });
    }

    if (
        newPassword.length < 14 ||
        !/[a-z]/.test(newPassword) ||
        !/[A-Z]/.test(newPassword) ||
        !/[0-9]/.test(newPassword) ||
        !/[^A-Za-z0-9]/.test(newPassword)
    ) {
        return res.status(400).json({
            message: "Password must contain at least 14 characters, including lowercase, uppercase, a number and a symbol.",
        });
    }

    let client;
    let transactionStarted = false;

    try {
        client = await pool.connect();

        await client.query("BEGIN");
        transactionStarted = true;

        const adminResult = await client.query(
            `SELECT id, password_hash
             FROM platform_admins
             WHERE id = $1
               AND status = 'active'
             FOR UPDATE`,
            [req.platformAdmin.id]
        );

        if (adminResult.rows.length === 0) {
            await client.query("ROLLBACK");
            transactionStarted = false;

            return res.status(401).json({
                message: "Platform administrator account is unavailable.",
            });
        }

        const admin = adminResult.rows[0];

        const passwordMatches = await argon2.verify(
            admin.password_hash,
            currentPassword
        );

        if (!passwordMatches) {
            await client.query("ROLLBACK");
            transactionStarted = false;

            return res.status(401).json({
                message: "Your current password is incorrect.",
            });
        }

        const newPasswordHash = await argon2.hash(
            newPassword,
            {
                type: argon2.argon2id,
                memoryCost: 19456,
                timeCost: 2,
                parallelism: 1,
            }
        );

        await client.query(
            `UPDATE platform_admins
             SET password_hash = $1,
                 must_change_password = FALSE,
                 password_changed_at = NOW(),
                 updated_at = NOW()
             WHERE id = $2`,
            [newPasswordHash, admin.id]
        );

        await revokeAllPlatformAdminSessions(
            admin.id,
            client
        );

        await client.query("COMMIT");
        transactionStarted = false;

        res.clearCookie(
            PLATFORM_SESSION_COOKIE,
            getPlatformClearCookieOptions()
        );

        return res.status(200).json({
            message: "Password changed successfully. Please sign in again.",
            requiresLogin: true,
        });
    } catch (error) {
        if (client && transactionStarted) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error(
                    "Platform password-change rollback failed:",
                    rollbackError.message
                );
            }
        }

        console.error(
            "Platform administrator password change failed:",
            error.message
        );

        return res.status(500).json({
            message: "Unable to change your password. Please try again.",
        });
    } finally {
        client?.release();
    }
};


export const getPlatformSession = (req, res) => {
    return res.status(200).json({
        message: "Platform session verified.",
        admin: getPlatformAdminResponse(req.platformAdmin),
    });
};

export const logoutPlatformAdmin = async (req, res) => {
    const token = req.cookies?.[PLATFORM_SESSION_COOKIE];

    try {
        await revokePlatformSession(token);

        res.clearCookie(
            PLATFORM_SESSION_COOKIE,
            getPlatformClearCookieOptions()
        );

        return res.status(200).json({
            message: "Platform logout successful.",
        });
    } catch (error) {
        console.error(
            "Platform administrator logout failed:",
            error.message
        );

        return res.status(500).json({
            message: "Unable to complete logout. Please try again.",
        });
    }
};
