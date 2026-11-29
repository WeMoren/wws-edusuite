import {
    getPlatformDashboardOverview,
} from "../services/platformDashboardService.js";

export const getPlatformDashboard = async (req, res) => {
    try {
        const dashboard = await getPlatformDashboardOverview();

        return res.status(200).json({
            success: true,
            dashboard,
        });
    } catch (error) {
        console.error(
            "Failed to fetch platform dashboard:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to load platform dashboard.",
        });
    }
};
