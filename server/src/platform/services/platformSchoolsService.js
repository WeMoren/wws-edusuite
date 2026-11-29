import pool from "../../config/db.js";

export const getPlatformSchools = async ({
    page = 1,
    limit = 20,
    search = "",
    status = "all",
}) => {
    const offset = (page - 1) * limit;
    const searchValue = search.trim();

    const filterValues = [searchValue, status];

    const filterCondition = `
        s.platform_is_hidden = FALSE

        AND (
            $1 = ''
            OR s.id::TEXT ILIKE '%' || $1 || '%'
            OR s.name ILIKE '%' || $1 || '%'
            OR s.email ILIKE '%' || $1 || '%'
            OR s.slug ILIKE '%' || $1 || '%'
            OR COALESCE(ls.plan_name, '') ILIKE '%' || $1 || '%'
        )

        AND (
            $2 = 'all'
            OR s.status = $2
        )
    `;

    const [
        schoolsResult,
        countResult,
        summaryResult,
    ] = await Promise.all([
        pool.query(
            `
            WITH latest_subscriptions AS (
                SELECT DISTINCT ON (sub.school_id)
                    sub.school_id,
                    sub.status AS subscription_status,
                    sub.trial_end,
                    sub.start_date,
                    sub.end_date,
                    sub.currency,
                    sub.amount,
                    plan.name AS plan_name

                FROM subscriptions sub

                INNER JOIN subscription_plans plan
                    ON plan.id = sub.plan_id

                ORDER BY
                    sub.school_id,
                    sub.created_at DESC,
                    sub.id DESC
            ),

            student_counts AS (
                SELECT
                    school_id,
                    COUNT(*) FILTER (
                        WHERE status = 'active'
                    )::INTEGER AS active_student_count

                FROM students

                GROUP BY school_id
            )

            SELECT
                s.id,
                s.name,
                s.slug,
                s.email,
                s.phone,
                s.status,
                s.created_at,
                s.platform_is_test,

                COALESCE(
                    sc.active_student_count,
                    0
                ) AS active_student_count,

                ls.subscription_status,
                ls.plan_name,
                ls.trial_end,
                ls.start_date AS subscription_start_date,
                ls.end_date AS subscription_end_date,
                ls.currency AS subscription_currency,
                ls.amount AS subscription_amount

            FROM schools s

            LEFT JOIN latest_subscriptions ls
                ON ls.school_id = s.id

            LEFT JOIN student_counts sc
                ON sc.school_id = s.id

            WHERE ${filterCondition}

            ORDER BY s.created_at DESC, s.id DESC

            LIMIT $3
            OFFSET $4;
            `,
            [...filterValues, limit, offset]
        ),

        pool.query(
            `
            WITH latest_subscriptions AS (
                SELECT DISTINCT ON (sub.school_id)
                    sub.school_id,
                    plan.name AS plan_name

                FROM subscriptions sub

                INNER JOIN subscription_plans plan
                    ON plan.id = sub.plan_id

                ORDER BY
                    sub.school_id,
                    sub.created_at DESC,
                    sub.id DESC
            )

            SELECT COUNT(*)::INTEGER AS total

            FROM schools s

            LEFT JOIN latest_subscriptions ls
                ON ls.school_id = s.id

            WHERE ${filterCondition};
            `,
            filterValues
        ),

        pool.query(`
            WITH latest_subscriptions AS (
                SELECT DISTINCT ON (school_id)
                    school_id,
                    status,
                    trial_end

                FROM subscriptions

                ORDER BY
                    school_id,
                    created_at DESC,
                    id DESC
            )

            SELECT
                COUNT(*)::INTEGER AS total_schools,

                COUNT(*) FILTER (
                    WHERE s.status = 'active'
                )::INTEGER AS active_schools,

                COUNT(*) FILTER (
                    WHERE ls.status = 'trial'
                      AND ls.trial_end > NOW()
                )::INTEGER AS trial_schools,

                COUNT(*) FILTER (
                    WHERE s.status = 'suspended'
                )::INTEGER AS suspended_schools

            FROM schools s

            LEFT JOIN latest_subscriptions ls
                ON ls.school_id = s.id

            WHERE s.platform_is_hidden = FALSE;
        `),
    ]);

    const total = countResult.rows[0].total;

    const summary = summaryResult.rows[0];

    return {
        schools: schoolsResult.rows,

        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },

        summary: {
            totalSchools: Number(summary.total_schools),
            activeSchools: Number(summary.active_schools),
            trialSchools: Number(summary.trial_schools),
            suspendedSchools: Number(summary.suspended_schools),
        },
    };
};


export const getPlatformSchoolById = async (schoolId) => {
    const result = await pool.query(
        `
        SELECT
            s.id,
            s.name,
            s.slug,
            s.email,
            s.phone,
            s.address,
            s.logo_url,
            s.status,
            s.created_at,
            s.platform_is_test,

            COALESCE(
                (
                    SELECT COUNT(*)::INTEGER
                    FROM students st
                    WHERE st.school_id = s.id
                      AND st.status = 'active'
                ),
                0
            ) AS active_student_count,

            COALESCE(
                (
                    SELECT COUNT(*)::INTEGER
                    FROM school_staff ss
                    WHERE ss.school_id = s.id
                      AND ss.status = 'active'
                ),
                0
            ) AS active_staff_count,

            latest_subscription.subscription_status,
            latest_subscription.plan_name,
            latest_subscription.billing_period,
            latest_subscription.price_per_student,
            latest_subscription.active_student_count
                AS subscription_active_student_count,
            latest_subscription.subscription_amount,
            latest_subscription.subscription_currency,
            latest_subscription.trial_start,
            latest_subscription.trial_end,
            latest_subscription.subscription_start_date,
            latest_subscription.subscription_end_date,
            latest_subscription.grace_period_end

        FROM schools s

        LEFT JOIN LATERAL (
            SELECT
                sub.status AS subscription_status,
                plan.name AS plan_name,
                sub.billing_period,
                sub.price_per_student,
                sub.active_student_count,
                sub.amount AS subscription_amount,
                sub.currency AS subscription_currency,
                sub.trial_start,
                sub.trial_end,
                sub.start_date AS subscription_start_date,
                sub.end_date AS subscription_end_date,
                sub.grace_period_end

            FROM subscriptions sub

            INNER JOIN subscription_plans plan
                ON plan.id = sub.plan_id

            WHERE sub.school_id = s.id

            ORDER BY
                sub.created_at DESC,
                sub.id DESC

            LIMIT 1
        ) latest_subscription ON TRUE

        WHERE s.id = $1
          AND s.platform_is_hidden = FALSE

        LIMIT 1;
        `,
        [schoolId]
    );

    return result.rows[0] || null;
};



export const getPlatformSchoolUsers = async (schoolId) => {
    const schoolResult = await pool.query(
        `
        SELECT id
        FROM schools
        WHERE id = $1
          AND platform_is_hidden = FALSE
        LIMIT 1;
        `,
        [schoolId]
    );

    if (schoolResult.rows.length === 0) {
        return null;
    }

    const result = await pool.query(
        `
        SELECT
            ss.id AS staff_id,
            ss.staff_id AS staff_number,
            ss.first_name,
            ss.last_name,
            ss.gender,
            ss.email AS staff_email,
            ss.status AS staff_status,
            ss.created_at AS staff_created_at,
            ss.updated_at AS staff_updated_at,

            COALESCE(
                positions.items,
                '[]'::JSON
            ) AS positions,

            u.id AS user_id,
            u.email AS account_email,
            u.status AS account_status,
            u.created_at AS account_created_at,

            COALESCE(
                account_roles.items,
                '[]'::JSON
            ) AS account_roles,

            invitation.id AS invitation_id,
            invitation.email AS invitation_email,
            invitation.created_at AS invitation_created_at,
            invitation.expires_at AS invitation_expires_at,
            invitation.accepted_at AS invitation_accepted_at,
            invitation.invalidated_at AS invitation_invalidated_at,

            CASE
                WHEN invitation.id IS NULL THEN NULL
                WHEN invitation.accepted_at IS NOT NULL THEN 'accepted'
                WHEN invitation.invalidated_at IS NOT NULL THEN 'revoked'
                WHEN invitation.expires_at <= NOW() THEN 'expired'
                ELSE 'pending'
            END AS invitation_status

        FROM users u

        LEFT JOIN school_staff ss
            ON ss.id = u.school_staff_id
           AND ss.school_id = u.school_id

        LEFT JOIN LATERAL (
            SELECT
                JSON_AGG(
                    JSON_BUILD_OBJECT(
                        'code', sp.code,
                        'name', sp.name
                    )
                    ORDER BY spa.assigned_at DESC, spa.id DESC
                ) AS items

            FROM staff_position_assignments spa

            INNER JOIN staff_positions sp
                ON sp.id = spa.position_id

            WHERE spa.staff_id = ss.id
              AND spa.school_id = ss.school_id
              AND spa.status = 'active'
        ) positions ON TRUE

        LEFT JOIN LATERAL (
            SELECT
                JSON_AGG(
                    JSON_BUILD_OBJECT(

                        'name', r.name
                    )
                    ORDER BY r.name
                ) AS items

            FROM user_roles ur

            INNER JOIN roles r
                ON r.id = ur.role_id

            WHERE ur.user_id = u.id
        ) account_roles ON TRUE

        LEFT JOIN LATERAL (
            SELECT
                si.id,
                si.email,
                si.created_at,
                si.expires_at,
                si.accepted_at,
                si.invalidated_at

            FROM staff_invitations si

            WHERE si.school_staff_id = ss.id
              AND si.school_id = ss.school_id

            ORDER BY
                si.created_at DESC,
                si.id DESC

            LIMIT 1
        ) invitation ON TRUE

        WHERE u.school_id = $1

        ORDER BY
            u.created_at DESC,
            u.id DESC;
        `,
        [schoolId]
    );

    return result.rows;
};

export const getPlatformSchoolActivity = async (schoolId) => {
    const schoolResult = await pool.query(
        `
        SELECT id
        FROM schools
        WHERE id = $1
          AND platform_is_hidden = FALSE
        LIMIT 1;
        `,
        [schoolId]
    );

    if (schoolResult.rows.length === 0) {
        return null;
    }

    const [activitiesResult, summaryResult] = await Promise.all([
        pool.query(
            `
            SELECT
                ra.id,
                ra.action,
                ra.description,
                ra.created_at,
                ra.user_id,

            CASE
                WHEN ra.user_id IS NULL THEN 'System'
                WHEN u.id IS NOT NULL
                THEN CONCAT_WS(' ', u.first_name, u.last_name)
                ELSE 'Former user'
            END AS performed_by

            FROM recent_activities ra

            LEFT JOIN users u
                ON u.id = ra.user_id
               AND u.school_id = ra.school_id

            WHERE ra.school_id = $1

            ORDER BY
                ra.created_at DESC,
                ra.id DESC

            LIMIT 50;
            `,
            [schoolId]
        ),

        pool.query(
            `
            SELECT
                COUNT(*)::INTEGER AS total_activities,
                MAX(created_at) AS latest_activity_at

            FROM recent_activities

            WHERE school_id = $1;
            `,
            [schoolId]
        ),
    ]);

    const summary = summaryResult.rows[0];

    return {
        activities: activitiesResult.rows,
        summary: {
            totalActivities: Number(summary.total_activities),
            latestActivityAt: summary.latest_activity_at,
        },
    };
};



export const getPlatformSchoolSubscription = async (schoolId) => {
    const schoolResult = await pool.query(
        `
        SELECT
            s.id,
            s.name,
            (
                SELECT COUNT(*)::INTEGER
                FROM students st
                WHERE st.school_id = s.id
                  AND st.status = 'active'
            ) AS active_student_count

        FROM schools s

        WHERE s.id = $1
          AND s.platform_is_hidden = FALSE

        LIMIT 1;
        `,
        [schoolId]
    );

    if (schoolResult.rows.length === 0) {
        return null;
    }

    const [subscriptionResult, paymentsResult] = await Promise.all([
        pool.query(
            `
            SELECT
                sub.id,
                sub.school_id,
                sub.status,
                sub.billing_period,
                sub.price_per_student,
                sub.active_student_count,
                sub.amount,
                sub.currency,
                sub.trial_start,
                sub.trial_end,
                sub.trial_grace_extension_days,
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

                sub.created_at,
                sub.updated_at,

                plan.id AS plan_id,
                plan.name AS plan_name,
                plan.description AS plan_description

            FROM subscriptions sub

            INNER JOIN subscription_plans plan
                ON plan.id = sub.plan_id

            CROSS JOIN platform_billing_settings settings

            WHERE sub.school_id = $1

            ORDER BY
                sub.created_at DESC,
                sub.id DESC

            LIMIT 1;
            `,
            [schoolId]
        ),

        pool.query(
            `
            SELECT
                payment.id,
                payment.subscription_id,
                payment.amount,
                payment.currency,
                payment.status,
                payment.payment_reference,
                payment.payment_method,
                payment.active_student_count,
                payment.price_per_student,
                payment.paid_at,
                payment.created_at

            FROM subscription_payments payment

            INNER JOIN subscriptions sub
                ON sub.id = payment.subscription_id
               AND sub.school_id = payment.school_id

            WHERE payment.school_id = $1

            ORDER BY
                payment.created_at DESC,
                payment.id DESC;
            `,
            [schoolId]
        ),
    ]);

    const subscription = subscriptionResult.rows[0] || null;

    let remainingTrialDays = 0;

    if (
        subscription?.status === "trial" &&
        subscription.trial_end
    ) {
        const difference =
            new Date(subscription.trial_end).getTime() - Date.now();

        remainingTrialDays = Math.max(
            0,
            Math.ceil(difference / (1000 * 60 * 60 * 24))
        );
    }

    return {
        school: schoolResult.rows[0],
        subscription: subscription
            ? {
                ...subscription,
                remaining_trial_days: remainingTrialDays,
            }
            : null,
        payments: paymentsResult.rows,
    };
};
