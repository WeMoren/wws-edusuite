
import { getPlatformActivities } from "../services/platformActivityService.js";

export const getPlatformActivity = async (req, res) => {
    try {
        const page = Number(req.query.page ?? 1);
        const limit = Number(req.query.limit ?? 20);
        const search = String(req.query.search ?? "");
        const action = String(req.query.action ?? "All");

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

        if (search.length > 200 || action.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Activity filters exceed the allowed length.",
            });
        }

        const result = await getPlatformActivities({
            page,
            limit,
            search,
            action,
        });

        return res.status(200).json({
            success: true,
            ...result,
        });
    } catch (error) {
        console.error(
            "Failed to fetch platform activity:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to load platform activity.",
        });
    }
};
