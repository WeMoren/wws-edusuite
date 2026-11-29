import express from "express";

import {
    authenticatePlatformAdmin,
    requirePlatformPasswordChangeComplete,
    requirePlatformPermission,
} from "../middleware/platformAuthMiddleware.js";

import {
    getPlatformDevelopment,
    updatePlatformDevelopmentItem,
} from "../controllers/platformDevelopmentController.js";

const router = express.Router();

router.use(
    authenticatePlatformAdmin,
    requirePlatformPasswordChangeComplete
);

router.get(
    "/",
    requirePlatformPermission("platform.development.view"),
    getPlatformDevelopment
);

router.patch(
    "/:itemKey",
    requirePlatformPermission("platform.development.manage"),
    updatePlatformDevelopmentItem
);

export default router;
