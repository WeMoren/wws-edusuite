import pool from "../../config/db.js";

export const getPlatformDashboardOverview = async () => {
    const statsResult = await pool.query(`
        WITH latest_subscriptions AS (
            SELECT DISTINCT ON (school_id)
                school_id,
                status,
                trial_end
            FROM subscriptions
            ORDER BY school_id, created_at DESC, id DESC
        )
        SELECT
            COUNT(DISTINCT s.id)::INTEGER AS total_schools,

            COUNT(DISTINCT s.id) FILTER (
                WHERE s.status = 'active'
            )::INTEGER AS active_schools,

            COUNT(DISTINCT s.id) FILTER (
                WHERE ls.status = 'trial'
                  AND ls.trial_end > NOW()
            )::INTEGER AS trial_schools,

            (
                SELECT COUNT(*)::INTEGER
                FROM students st
                INNER JOIN schools visible_schools
                    ON visible_schools.id = st.school_id
                WHERE st.status = 'active'
                  AND visible_schools.platform_is_hidden = FALSE
            ) AS total_students

        FROM schools s
        LEFT JOIN latest_subscriptions ls
            ON ls.school_id = s.id
        WHERE s.platform_is_hidden = FALSE;
    `);

    const recentSchoolsResult = await pool.query(`
        SELECT
            id,
            name,
            email,
            status,
            created_at,
            platform_is_test
        FROM schools
        WHERE platform_is_hidden = FALSE
        ORDER BY created_at DESC, id DESC
        LIMIT 5;
    `);

    const stats = statsResult.rows[0];

    return {
        statistics: {
            totalSchools: Number(stats.total_schools),
            activeSchools: Number(stats.active_schools),
            trialSchools: Number(stats.trial_schools),
            totalStudents: Number(stats.total_students),
        },
        recentSchools: recentSchoolsResult.rows,
    };
};
