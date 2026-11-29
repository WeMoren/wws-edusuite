
import express from "express";

import {
    getPlatformDashboard,
} from "../controllers/platformDashboardController.js";

import {
    authenticatePlatformAdmin,
    requirePlatformPasswordChangeComplete,
    requirePlatformPermission,
} from "../middleware/platformAuthMiddleware.js";

const router = express.Router();

router.get(
    "/overview",
    authenticatePlatformAdmin,
    requirePlatformPasswordChangeComplete,
    requirePlatformPermission("platform.dashboard.view"),
    getPlatformDashboard
);

export default router;
