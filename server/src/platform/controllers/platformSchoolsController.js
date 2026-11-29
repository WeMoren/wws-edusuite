
import {
    getPlatformSchools,
    getPlatformSchoolById,
    getPlatformSchoolUsers as fetchPlatformSchoolUsers,
    getPlatformSchoolActivity as fetchPlatformSchoolActivity,
    getPlatformSchoolSubscription as fetchPlatformSchoolSubscription,
} from "../services/platformSchoolsService.js";

import {
    extendTrialSubscription,
    extendSubscriptionGracePeriod,
    activateSubscription,
} from "../services/platformSubscriptionActionsService.js";

export const getPlatformSchoolsList = async (req, res) => {
    try {
        const page = Number(req.query.page ?? 1);
        const limit = Number(req.query.limit ?? 20);
        const search = String(req.query.search ?? "");
        const status = String(req.query.status ?? "all");

        if (
            !Number.isInteger(page) ||
            page < 1 ||
            !Number.isInteger(limit) ||
            ![10, 20, 50].includes(limit)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination parameters.",
            });
        }

        if (
            search.length > 200 ||
            !["all", "active", "suspended"].includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid school filters.",
            });
        }

        const result = await getPlatformSchools({
            page,
            limit,
            search,
            status,
        });

        return res.status(200).json({
            success: true,
            ...result,
        });
    } catch (error) {
        console.error(
            "Failed to fetch platform schools:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to load platform schools.",
        });
    }
};

export const getPlatformSchoolDetails = async (req, res) => {
    try {
        const { schoolId } = req.params;

        const uuidRegex =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (!uuidRegex.test(schoolId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid school ID.",
            });
        }

        const school = await getPlatformSchoolById(schoolId);

        if (!school) {
            return res.status(404).json({
                success: false,
                message: "School not found.",
            });
        }

        return res.status(200).json({
            success: true,
            school,
        });
    } catch (error) {
        console.error(
            "Failed to fetch platform school details:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to load school details.",
        });
    }
};

export const getPlatformSchoolUsers = async (req, res) => {
    try {
        const { schoolId } = req.params;

        const uuidRegex =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (!uuidRegex.test(schoolId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid school ID.",
            });
        }

        const staff = await fetchPlatformSchoolUsers(schoolId);

        if (staff === null) {
            return res.status(404).json({
                success: false,
                message: "School not found.",
            });
        }

        return res.status(200).json({
            success: true,
            staff,
        });
    } catch (error) {
        console.error(
            "Failed to fetch platform school users:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to load school users and staff.",
        });
    }
};


export const getPlatformSchoolActivity = async (req, res) => {
    try {
        const { schoolId } = req.params;

        const uuidRegex =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (!uuidRegex.test(schoolId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid school ID.",
            });
        }

        const result = await fetchPlatformSchoolActivity(schoolId);

        if (result === null) {
            return res.status(404).json({
                success: false,
                message: "School not found.",
            });
        }

        return res.status(200).json({
            success: true,
            ...result,
        });
    } catch (error) {
        console.error(
            "Failed to fetch platform school activity:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to load school activity.",
        });
    }
};


export const getPlatformSchoolSubscription = async (req, res) => {
    try {
        const { schoolId } = req.params;

        const uuidRegex =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (!uuidRegex.test(schoolId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid school ID.",
            });
        }

        const result = await fetchPlatformSchoolSubscription(schoolId);

        if (result === null) {
            return res.status(404).json({
                success: false,
                message: "School not found.",
            });
        }

        return res.status(200).json({
            success: true,
            ...result,
        });
    } catch (error) {
        console.error(
            "Failed to fetch platform school subscription:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to load school subscription.",
        });
    }
};
// -----------------------------------------------------------------------------
// Platform subscription actions
// -----------------------------------------------------------------------------

const getSubscriptionActionErrorStatus = (error) => {
    const message = error.message || "";

    if (message === "The school's subscription could not be found.") {
        return 404;
    }

    if (
        message === "A reason is required for this subscription action." ||
        message === "A valid school ID is required." ||
        message === "A valid platform administrator ID is required." ||
        /^Trial extensions must be between/.test(message) ||
        /^Grace-period extensions must be between/.test(message)
    ) {
        return 400;
    }

    if (
        message.startsWith("Only a subscription with an existing trial") ||
        message.startsWith("The cumulative trial extension cannot exceed") ||
        message.startsWith("The cumulative trial grace extension cannot exceed") ||
        message.startsWith("The cumulative paid grace extension cannot exceed") ||
        message === "This subscription status does not support grace-period extension." ||
        message === "This subscription cannot currently be activated." ||
        message === "The trial deadline could not be extended." ||
        message === "The trial grace-period deadline could not be extended." ||
        message === "The paid grace-period deadline could not be extended." ||
        message === "The subscription could not be activated."
    ) {
        return 409;
    }

    return 500;
};

const handlePlatformSubscriptionAction = async (
    req,
    res,
    action,
    successMessage,
    options = {}
) => {
    try {
        const { schoolId } = req.params;
        const body = req.body ?? {};

        const uuidRegex =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (!uuidRegex.test(schoolId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid school ID.",
            });
        }

        if (
            typeof body !== "object" ||
            body === null ||
            Array.isArray(body)
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid request body is required.",
            });
        }

        if (
            typeof body.reason !== "string" ||
            !body.reason.trim() ||
            body.reason.trim().length > 1000
        ) {
            return res.status(400).json({
                success: false,
                message: "A reason between 1 and 1000 characters is required.",
            });
        }

        if (
            options.acceptsAddedDays &&
            body.addedDays !== undefined &&
            (!Number.isInteger(body.addedDays) || body.addedDays < 1)
        ) {
            return res.status(400).json({
                success: false,
                message: "Added days must be a positive whole number.",
            });
        }

        const result = await action({
            schoolId,
            platformAdminId: req.platformAdmin?.id,
            reason: body.reason.trim(),
            ...(options.acceptsAddedDays
                ? { addedDays: body.addedDays }
                : {}),
            ipAddress: req.ip || null,
            userAgent: req.get("user-agent") || null,
        });

        return res.status(200).json({
            success: true,
            message: successMessage,
            ...result,
        });
    } catch (error) {
        const status = getSubscriptionActionErrorStatus(error);

        console.error(
            "Platform subscription action failed:",
            error.message
        );

        return res.status(status).json({
            success: false,
            message:
                status === 500
                    ? "The subscription action could not be completed."
                    : error.message,
        });
    }
};

export const extendPlatformSchoolTrial = (req, res) =>
    handlePlatformSubscriptionAction(
        req,
        res,
        extendTrialSubscription,
        "The school's trial period was extended successfully.",
        { acceptsAddedDays: true }
    );

export const extendPlatformSchoolGracePeriod = (req, res) =>
    handlePlatformSubscriptionAction(
        req,
        res,
        extendSubscriptionGracePeriod,
        "The school's grace period was extended successfully.",
        { acceptsAddedDays: true }
    );

export const activatePlatformSchoolSubscription = (req, res) =>
    handlePlatformSubscriptionAction(
        req,
        res,
        activateSubscription,
        "The school's subscription was activated successfully."
    );
