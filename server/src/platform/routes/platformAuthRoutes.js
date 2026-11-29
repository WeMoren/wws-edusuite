
import express from "express";
import rateLimit from "express-rate-limit";

import {
    loginPlatformAdmin,
    getPlatformSession,
    logoutPlatformAdmin,
    changePlatformAdminPassword,
} from "../controllers/platformAuthController.js";

import {
    authenticatePlatformAdmin,
} from "../middleware/platformAuthMiddleware.js";

const router = express.Router();

const platformLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: {
        message: "Too many login attempts. Please try again later.",
    },
});

const requirePlatformOrigin = (req, res, next) => {
    const requestOrigin = req.get("origin");

   const configuredFrontendUrl = process.env.FRONTEND_URL;

    if (!configuredFrontendUrl && process.env.NODE_ENV === "production") {
        return res.status(500).json({
            message: "Platform frontend origin is not configured.",
        });
    }

    const allowedFrontendUrl =
    configuredFrontendUrl || "http://localhost:5173";

    try {
        const allowedOrigin = new URL(allowedFrontendUrl).origin;
        const receivedOrigin = requestOrigin
            ? new URL(requestOrigin).origin
            : null;

        if (!receivedOrigin || receivedOrigin !== allowedOrigin) {
            return res.status(403).json({
                message: "Request origin is not allowed.",
            });
        }

        return next();
    } catch {
        return res.status(403).json({
            message: "Request origin is not allowed.",
        });
    }
};

router.post(
    "/login",
    requirePlatformOrigin,
    platformLoginLimiter,
    loginPlatformAdmin
);

router.get(
    "/session",
    authenticatePlatformAdmin,
    getPlatformSession
);

router.post(
    "/change-password",
    requirePlatformOrigin,
    authenticatePlatformAdmin,
    changePlatformAdminPassword
);

router.post(
    "/logout",
    requirePlatformOrigin,
    authenticatePlatformAdmin,
    logoutPlatformAdmin
);

export default router;
