import pool from "../../config/db.js";

export const getPlatformSubscriptions = async () => {
    const result = await pool.query(
        `
        SELECT DISTINCT ON (sub.school_id)
            sub.id,
            sub.school_id,
            school.name AS school_name,
            sub.status,
            sub.billing_period,
            sub.price_per_student,
            sub.active_student_count,
            sub.amount,
            sub.currency,
            sub.trial_start,
            sub.trial_end,
            sub.start_date,
            sub.end_date,
            sub.grace_period_end,

            CASE
                WHEN sub.status = 'trial'
                AND sub.trial_end IS NOT NULL
                THEN
                    sub.trial_end
                    + (
                        (
                            settings.grace_period_days
                            + sub.trial_grace_extension_days
                        ) * INTERVAL '1 day'
                    )

                WHEN sub.status IN ('active', 'expired')
                THEN sub.grace_period_end

                ELSE NULL
            END AS effective_grace_period_end,

            plan.name AS plan_name,
            sub.created_at,
            sub.updated_at

        FROM subscriptions sub

        INNER JOIN schools school
            ON school.id = sub.school_id

        INNER JOIN subscription_plans plan
            ON plan.id = sub.plan_id

        CROSS JOIN platform_billing_settings settings

        WHERE school.platform_is_hidden = FALSE

        ORDER BY
            sub.school_id,
            sub.created_at DESC,
            sub.id DESC;
        `
    );

    return result.rows;
};
