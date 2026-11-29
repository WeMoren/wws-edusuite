import pool from "../../config/db.js";

const getResponseTime = async (check) => {
    const startedAt = performance.now();

    try {
        const result = await check();

        return {
            status: "Operational",
            responseTime: `${Math.round(performance.now() - startedAt)} ms`,
            result,
        };
    } catch (error) {
        return {
            status: "Unavailable",
            responseTime: "—",
            error: error.message,
        };
    }
};

export const getPlatformSystemHealth = async () => {
    const database = await getResponseTime(async () => {
        await pool.query("SELECT 1");
        return true;
    });

    const paymentConfigured = Boolean(
        process.env.PAYSTACK_SECRET_KEY
    );

    const emailConfigured = Boolean(
        process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL
    );

    const services = [
        {
            id: "SYS-001",
            service: "Backend API",
            description: "Node.js / Express REST API",
            status: "Operational",
            responseTime: "—",
        },
        {
            id: "SYS-002",
            service: "PostgreSQL Database",
            description: "Primary application database",
            status: database.status,
            responseTime: database.responseTime,
        },
        {
            id: "SYS-003",
            service: "Authentication Service",
            description: "Platform authentication and session validation",
            status: "Not Monitored",
            responseTime: "—",
        },
        {
            id: "SYS-004",
            service: "Subscription Service",
            description: "School subscription management",
            status: "Not Monitored",
            responseTime: "—",
        },
        {
            id: "SYS-005",
            service: "Paystack Integration",
            description: "Subscription payment provider configuration",
            status: paymentConfigured
                ? "Configured"
                : "Not Configured",
            responseTime: "—",
        },
        {
            id: "SYS-006",
            service: "Email Service",
            description: "Transactional email provider configuration",
            status: emailConfigured
                ? "Configured"
                : "Not Configured",
            responseTime: "—",
        },
    ];

    const unavailableServices = services.filter(
        (service) => service.status === "Unavailable"
    ).length;

    const configuredServices = services.filter(
        (service) => service.status === "Configured"
    ).length;

    const operationalServices = services.filter(
        (service) => service.status === "Operational"
    ).length;

    const overallStatus = unavailableServices > 0
        ? "Degraded"
        : "Operational";

    return {
        overallStatus,
        services,
        summary: {
            total: services.length,
            operational: operationalServices,
            configured: configuredServices,
            unavailable: unavailableServices,
        },
        environment: {
            application: process.env.NODE_ENV || "development",
            runtime: `Node.js ${process.version}`,
            database: "PostgreSQL",
            uptimeSeconds: Math.floor(process.uptime()),
            memoryUsage: process.memoryUsage().rss,
        },
        checkedAt: new Date().toISOString(),
    };
};
