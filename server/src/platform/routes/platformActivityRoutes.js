import express from "express";
import { getPlatformActivity } from "../controllers/platformActivityController.js";
import {
    authenticatePlatformAdmin,
    requirePlatformPasswordChangeComplete,
    requirePlatformPermission,
} from "../middleware/platformAuthMiddleware.js";

const router = express.Router();

router.get(
    "/",
    authenticatePlatformAdmin,
    requirePlatformPasswordChangeComplete,
    requirePlatformPermission("platform.activity.view"),
    getPlatformActivity
);

export default router;
