import express from "express";

import {
    authenticatePlatformAdmin,
    requirePlatformPasswordChangeComplete,
    requirePlatformPermission,
} from "../middleware/platformAuthMiddleware.js";

import {
    getPlatformSystemHealth,
} from "../controllers/platformSystemHealthController.js";

const router = express.Router();

router.get(
    "/",
    authenticatePlatformAdmin,
    requirePlatformPasswordChangeComplete,
    requirePlatformPermission("platform.system_health.view"),
    getPlatformSystemHealth
);

export default router;
