import pool from "../../config/db.js";

export const getPlatformUsers = async () => {
    const result = await pool.query(
        `
        SELECT
            u.id,
            u.school_id,
            u.first_name,
            u.last_name,
            u.email,
            u.status,
            u.created_at,

            s.name AS school_name,

            ss.id AS staff_id,
            ss.staff_id AS staff_number,

            COALESCE(
                account_roles.items,
                '[]'::JSON
            ) AS roles

        FROM users u

        INNER JOIN schools s
            ON s.id = u.school_id

        LEFT JOIN school_staff ss
            ON ss.id = u.school_staff_id
           AND ss.school_id = u.school_id

        LEFT JOIN LATERAL (
            SELECT
                JSON_AGG(
                    r.name
                    ORDER BY r.name
                ) AS items

            FROM user_roles ur

            INNER JOIN roles r
                ON r.id = ur.role_id

            WHERE ur.user_id = u.id
        ) account_roles ON TRUE

        WHERE s.platform_is_hidden = FALSE

        ORDER BY
            u.created_at DESC,
            u.id DESC;
        `
    );

    return result.rows;
};
