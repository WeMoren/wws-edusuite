import express from "express";

import {
    authenticatePlatformAdmin,
    requirePlatformPasswordChangeComplete,
    requirePlatformPermission,
} from "../middleware/platformAuthMiddleware.js";

import {
    getPlatformUsers,
} from "../controllers/platformUsersController.js";

const router = express.Router();

router.get(
    "/",
    authenticatePlatformAdmin,
    requirePlatformPasswordChangeComplete,
    requirePlatformPermission("platform.users.view"),
    getPlatformUsers
);

export default router;
