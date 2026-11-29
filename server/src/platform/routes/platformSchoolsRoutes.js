
import express from "express";

import {
    getPlatformSchoolsList,
    getPlatformSchoolDetails,
    getPlatformSchoolUsers,
    getPlatformSchoolActivity,
    getPlatformSchoolSubscription,
    extendPlatformSchoolTrial,
    extendPlatformSchoolGracePeriod,
    activatePlatformSchoolSubscription,
} from "../controllers/platformSchoolsController.js";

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
    requirePlatformPermission("platform.schools.view"),
    getPlatformSchoolsList
);

router.get(
    "/:schoolId/users",
    authenticatePlatformAdmin,
    requirePlatformPasswordChangeComplete,
    requirePlatformPermission("platform.school_users.view"),
    getPlatformSchoolUsers
);

router.get(
    "/:schoolId/activity",
    authenticatePlatformAdmin,
    requirePlatformPasswordChangeComplete,
    requirePlatformPermission("platform.activity.view"),
    getPlatformSchoolActivity
);
router.get(
    "/:schoolId/subscription",
    authenticatePlatformAdmin,
    requirePlatformPasswordChangeComplete,
    requirePlatformPermission("platform.subscriptions.view"),
    getPlatformSchoolSubscription
);

router.get(
    "/:schoolId",
    authenticatePlatformAdmin,
    requirePlatformPasswordChangeComplete,
    requirePlatformPermission("platform.schools.view"),
    getPlatformSchoolDetails
);

router.post(
    "/:schoolId/subscription/actions/extend-trial",
    authenticatePlatformAdmin,
    requirePlatformPasswordChangeComplete,
    requirePlatformPermission("platform.subscriptions.manage"),
    extendPlatformSchoolTrial
);

router.post(
    "/:schoolId/subscription/actions/extend-grace-period",
    authenticatePlatformAdmin,
    requirePlatformPasswordChangeComplete,
    requirePlatformPermission("platform.subscriptions.manage"),
    extendPlatformSchoolGracePeriod
);

router.post(
    "/:schoolId/subscription/actions/activate",
    authenticatePlatformAdmin,
    requirePlatformPasswordChangeComplete,
    requirePlatformPermission("platform.subscriptions.manage"),
    activatePlatformSchoolSubscription
);

export default router;
