import {
    getPlatformSystemHealth as fetchPlatformSystemHealth,
} from "../services/platformSystemHealthService.js";

export const getPlatformSystemHealth = async (req, res) => {
    try {
        const health = await fetchPlatformSystemHealth();

        return res.status(200).json({
            success: true,
            ...health,
        });
    } catch (error) {
        console.error(
            "Failed to fetch platform system health:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to load system health information.",
        });
    }
};
