import {
    getPlatformUsers as fetchPlatformUsers,
} from "../services/platformUsersService.js";

export const getPlatformUsers = async (req, res) => {
    try {
        const users = await fetchPlatformUsers();

        return res.status(200).json({
            success: true,
            users,
        });
    } catch (error) {
        console.error(
            "Failed to fetch platform users:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to load platform users.",
        });
    }
};
