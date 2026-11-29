import {
    getPlatformSubscriptions,
} from "../services/platformSubscriptionsService.js";

export const getPlatformSubscriptionsList = async (req, res) => {
    try {
        const subscriptions = await getPlatformSubscriptions();

        return res.status(200).json({
            success: true,
            subscriptions,
        });
    } catch (error) {
        console.error("Platform subscriptions error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve platform subscriptions.",
        });
    }
};
