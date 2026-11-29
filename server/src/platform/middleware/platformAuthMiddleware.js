
import {
    validatePlatformSession,
} from "../services/platformSessionService.js";

export const PLATFORM_SESSION_COOKIE = "wws_platform_session";

export const authenticatePlatformAdmin = async (req, res, next) => {
    const token = req.cookies?.[PLATFORM_SESSION_COOKIE];

    if (!token) {
        return res.status(401).json({
            message: "Platform administrator authentication required.",
        });
    }

    try {
        const admin = await validatePlatformSession(token);

        if (!admin) {
            return res.status(401).json({
                message: "Your platform session is invalid or has expired. Please sign in again.",
            });
        }

        req.platformAdmin = admin;

        return next();
    } catch (error) {
        console.error(
            "Platform authentication failed:",
            error.message
        );

        return res.status(500).json({
            message: "Unable to verify your platform session.",
        });
    }
};

export const requirePlatformPasswordChangeComplete = (req, res, next) => {
    if (!req.platformAdmin) {
        return res.status(401).json({
            message: "Platform administrator authentication required.",
        });
    }

    if (req.platformAdmin.mustChangePassword === true) {
        return res.status(403).json({
            code: "PASSWORD_CHANGE_REQUIRED",
            message: "You must change your password before accessing the Platform Control Panel.",
        });
    }

    return next();
};

export const requirePlatformPermission = (permissionCode) => {
    return (req, res, next) => {
        if (!req.platformAdmin) {
            return res.status(401).json({
                message: "Platform administrator authentication required.",
            });
        }

        const permissions = req.platformAdmin.permissions;

        if (
            !Array.isArray(permissions) ||
            !permissions.includes(permissionCode)
        ) {
            return res.status(403).json({
                message: "You do not have permission to perform this action.",
            });
        }

        return next();
    };
};
