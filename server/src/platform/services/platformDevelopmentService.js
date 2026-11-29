import pool from "../../config/db.js";

const getDatabaseStatus = async () => {
    const startedAt = performance.now();

    try {
        await pool.query("SELECT 1");

        return {
            status: "Operational",
            responseTime: `${Math.round(performance.now() - startedAt)} ms`,
        };
    } catch {
        return {
            status: "Unavailable",
            responseTime: "—",
        };
    }
};

export const getPlatformDevelopment = async () => {
    const database = await getDatabaseStatus();

    const paymentConfigured = Boolean(
        process.env.PAYSTACK_SECRET_KEY
    );

    const emailConfigured = Boolean(
        process.env.RESEND_API_KEY &&
        process.env.RESEND_FROM_EMAIL
    );

    const environment = [
        { label: "Frontend", value: "React + Vite" },
        { label: "Backend", value: "Node.js + Express 5" },
        { label: "Database", value: "PostgreSQL" },
        { label: "School Authentication", value: "JWT + Argon2id" },
        {
            label: "Platform Authentication",
            value: "Secure HTTP-only Sessions",
        },
        { label: "Version Control", value: "Git + GitHub" },
    ];

    const integrations = [
        {
            name: "PostgreSQL",
            description: "Primary application database and persistent storage",
            status: database.status,
            responseTime: database.responseTime,
        },
        {
            name: "Backend API",
            description: "Express REST API and platform endpoints",
            status: "Operational",
            responseTime: "—",
        },
        {
            name: "Authentication",
            description: "School JWT authentication and protected platform sessions",
            status: "Implemented",
        },
        {
            name: "Paystack",
            description: "School subscription checkout and payment verification",
            status: paymentConfigured ? "Configured" : "Not Configured",
        },
        {
            name: "Resend Email",
            description: "Transactional email provider configuration",
            status: emailConfigured ? "Configured" : "Not Configured",
        },
        {
            name: "System Health",
            description: "Protected API and PostgreSQL availability checks",
            status: "Implemented",
        },
    ];

    const result = await pool.query(
        `SELECT
            id,
            item_key AS "itemKey",
            title,
            description,
            status,
            sort_order AS "sortOrder",
            updated_at AS "updatedAt"
         FROM platform_development_items
         WHERE is_active = TRUE
         ORDER BY sort_order ASC, title ASC`
    );

    const developmentAreas = result.rows.map((item) => ({
        ...item,
        statusLabel: item.status
            .split("_")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" "),
    }));

    const summary = {
        total: developmentAreas.length,
        implemented: developmentAreas.filter(
            (item) => item.status === "implemented"
        ).length,
        inDevelopment: developmentAreas.filter(
            (item) => item.status === "in_development"
        ).length,
        pending: developmentAreas.filter(
            (item) => item.status === "pending"
        ).length,
        blocked: developmentAreas.filter(
            (item) => item.status === "blocked"
        ).length,
    };

    return {
        environment,
        integrations,
        developmentAreas,
        summary,
        checkedAt: new Date().toISOString(),
    };
};

export const updatePlatformDevelopmentItem = async ({
    itemKey,
    status,
    adminId,
}) => {
    const result = await pool.query(
        `UPDATE platform_development_items
         SET
            status = $1,
            updated_by = $2,
            updated_at = NOW()
         WHERE item_key = $3
           AND is_active = TRUE
         RETURNING
            id,
            item_key AS "itemKey",
            title,
            description,
            status,
            updated_at AS "updatedAt"`,
        [status, adminId, itemKey]
    );

    return result.rows[0] || null;
};
