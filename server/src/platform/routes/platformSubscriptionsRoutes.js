import express from "express";

import {
    authenticatePlatformAdmin,
    requirePlatformPasswordChangeComplete,
    requirePlatformPermission,
} from "../middleware/platformAuthMiddleware.js";

import {
    getPlatformSubscriptionsList,
} from "../controllers/platformSubscriptionsController.js";

const router = express.Router();

router.get(
    "/",
    authenticatePlatformAdmin,
    requirePlatformPasswordChangeComplete,
    requirePlatformPermission("platform.subscriptions.view"),
    getPlatformSubscriptionsList
);

export default router;
