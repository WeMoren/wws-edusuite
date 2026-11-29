import {
    getPlatformDevelopment as fetchPlatformDevelopment,
    updatePlatformDevelopmentItem as savePlatformDevelopmentItem,
} from "../services/platformDevelopmentService.js";

const ALLOWED_STATUSES = [
    "implemented",
    "in_development",
    "pending",
    "blocked",
];

export const getPlatformDevelopment = async (req, res) => {
    try {
        const development = await fetchPlatformDevelopment();

        return res.status(200).json({
            success: true,
            canManage: req.platformAdmin.permissions?.includes(
                "platform.development.manage"
            ) === true,
            ...development,
        });
    } catch (error) {
        console.error("Platform development error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve platform development information.",
        });
    }
};

export const updatePlatformDevelopmentItem = async (req, res) => {
    try {
        const { itemKey } = req.params;
        const { status } = req.body || {};

        if (
            typeof itemKey !== "string" ||
            !/^[a-z0-9_-]{1,100}$/.test(itemKey)
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid development item key is required.",
            });
        }

        if (!ALLOWED_STATUSES.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "A valid development status is required.",
            });
        }

        const item = await savePlatformDevelopmentItem({
            itemKey,
            status,
            adminId: req.platformAdmin.id,
        });

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Development item not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Development progress updated successfully.",
            item,
        });
    } catch (error) {
        console.error("Platform development update error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update development progress.",
        });
    }
};
