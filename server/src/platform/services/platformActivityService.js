
import pool from "../../config/db.js";

export const getPlatformActivities = async ({
    page = 1,
    limit = 20,
    search = "",
    action = "All",
}) => {
    const offset = (page - 1) * limit;

    const searchValue = search.trim();

    const filterValues = [searchValue, action];

    const filterCondition = `
        s.platform_is_hidden = FALSE
        AND (
            $1 = ''
            OR ra.id::TEXT ILIKE '%' || $1 || '%'
            OR ra.action ILIKE '%' || $1 || '%'
            OR ra.description ILIKE '%' || $1 || '%'
            OR s.name ILIKE '%' || $1 || '%'
            OR CONCAT_WS(' ', u.first_name, u.last_name)
                ILIKE '%' || $1 || '%'
        )
        AND (
            $2 = 'All'
            OR ra.action = $2
        )
    `;

    const [activitiesResult, countResult, summaryResult, actionsResult] =
        await Promise.all([
            pool.query(
                `
                SELECT
                    ra.id,
                    ra.action,
                    ra.description,
                    ra.created_at,
                    ra.user_id,

                    s.id AS school_id,
                    s.name AS school_name,
                    s.platform_is_test,

                    CASE
                        WHEN u.id IS NOT NULL
                        THEN CONCAT_WS(' ', u.first_name, u.last_name)
                        ELSE 'Former user'
                    END AS performed_by

                FROM recent_activities ra

                INNER JOIN schools s
                    ON s.id = ra.school_id

                LEFT JOIN users u
                    ON u.id = ra.user_id
                   AND u.school_id = ra.school_id

                WHERE ${filterCondition}

                ORDER BY ra.created_at DESC, ra.id DESC

                LIMIT $3
                OFFSET $4;
                `,
                [...filterValues, limit, offset]
            ),

            pool.query(
                `
                SELECT COUNT(*)::INTEGER AS total

                FROM recent_activities ra

                INNER JOIN schools s
                    ON s.id = ra.school_id

                LEFT JOIN users u
                    ON u.id = ra.user_id
                   AND u.school_id = ra.school_id

                WHERE ${filterCondition};
                `,
                filterValues
            ),

            pool.query(`
                SELECT
                    COUNT(*)::INTEGER AS total_activities,
                    COUNT(DISTINCT ra.school_id)::INTEGER
                        AS schools_affected,
                    COUNT(*) FILTER (
                        WHERE s.platform_is_test = TRUE
                    )::INTEGER AS test_school_activities

                FROM recent_activities ra

                INNER JOIN schools s
                    ON s.id = ra.school_id

                WHERE s.platform_is_hidden = FALSE;
            `),

            pool.query(`
                SELECT DISTINCT ra.action

                FROM recent_activities ra

                INNER JOIN schools s
                    ON s.id = ra.school_id

                WHERE s.platform_is_hidden = FALSE

                ORDER BY ra.action ASC;
            `),
        ]);

    const total = countResult.rows[0].total;

    return {
        activities: activitiesResult.rows,

        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },

        summary: summaryResult.rows[0],

        actionOptions: actionsResult.rows.map(
            (row) => row.action
        ),
    };
};
