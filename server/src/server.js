import dotenv from "dotenv";
dotenv.config();

import cors from "cors";
import cookieParser from "cookie-parser";
import express from "express";
import pool from "./config/db.js";
import { startNotificationWorker } from "./workers/notificationWorker.js";
import authRoutes from "./routes/authRoutes.js";
import subscriptionPlanRoutes from "./routes/subscriptionPlanRoutes.js";
import subscriptionRoutes from "./routes/subscriptionRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import parentRoutes from "./routes/parentRoutes.js";
import enrollmentRoutes from "./routes/enrollmentRoutes.js";
import studentProgressionRoutes from "./routes/studentProgressionRoutes.js";
import studentPromotionCriteriaRoutes from "./routes/studentPromotionCriteriaRoutes.js";
import academicSessionRoutes from "./routes/academicSessionRoutes.js";
import academicLevelRoutes from "./routes/academicLevelRoutes.js";
import classRoutes from "./routes/classRoutes.js";
import sectionRoutes from "./routes/sectionRoutes.js";
import teacherRoutes from "./routes/teacherRoutes.js";
import staffRoutes from "./routes/staffRoutes.js";
import feeStructureRoutes from "./routes/feeStructureRoutes.js";
import termRoutes from "./routes/termRoutes.js";
import studentFinancialAccountRoutes from "./routes/studentFinancialAccountRoutes.js";
import financialSummaryRoutes from "./routes/financialSummaryRoutes.js";
import academicAnalyticsRoutes from "./routes/academicAnalyticsRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import paymentReceiptRoutes from "./routes/paymentReceiptRoutes.js";
import schoolOfficialRoutes from "./routes/schoolOfficialRoutes.js";
import schoolProfileRoutes from "./routes/schoolProfileRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import expenseCategoryRoutes from "./routes/expenseCategoryRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import subjectRoutes from "./routes/subjectRoutes.js";
import streamRoutes from "./routes/streamRoutes.js";
import subjectCombinationRoutes from "./routes/subjectCombinationRoutes.js";
import resultRoutes from "./routes/resultRoutes.js";
import resultSettingsRoutes from "./routes/resultSettingsRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import recentActivityRoutes from "./routes/recentActivityRoutes.js";
import platformAuthRoutes from "./platform/routes/platformAuthRoutes.js";
import platformDashboardRoutes from "./platform/routes/platformDashboardRoutes.js";
import platformActivityRoutes from "./platform/routes/platformActivityRoutes.js";
import platformSchoolsRoutes from "./platform/routes/platformSchoolsRoutes.js";
import platformSubscriptionsRoutes from "./platform/routes/platformSubscriptionsRoutes.js";
import platformUsersRoutes from "./platform/routes/platformUsersRoutes.js";
import platformSystemHealthRoutes from "./platform/routes/platformSystemHealthRoutes.js";
import platformDevelopmentRoutes from "./platform/routes/platformDevelopmentRoutes.js";

const app = express();

app.use( cors({
        origin: "http://localhost:5173",
         credentials: true,
        methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    }));

app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());

app.use("/api/platform/auth", platformAuthRoutes);
app.use("/api/platform/activity", platformActivityRoutes);
app.use("/api/platform/schools", platformSchoolsRoutes);
app.use("/api/platform/subscriptions", platformSubscriptionsRoutes);
app.use("/api/platform/users", platformUsersRoutes);
app.use("/api/platform/system-health", platformSystemHealthRoutes);
app.use("/api/platform/development", platformDevelopmentRoutes);

app.use("/api/platform/dashboard", platformDashboardRoutes);

app.use("/api/school-profile", schoolProfileRoutes);
app.use("/api/school-officials", schoolOfficialRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/subscription", subscriptionRoutes);
app.use("/api/subscription-plans", subscriptionPlanRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/parents", parentRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/student-progressions", studentProgressionRoutes);
app.use(
    "/api/student-promotion-criteria",
    studentPromotionCriteriaRoutes
);
app.use("/api/academic-levels", academicLevelRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/sections", sectionRoutes);
app.use("/api/academic-sessions", academicSessionRoutes);
app.use("/api/terms", termRoutes);
app.use("/api/subject-combinations", subjectCombinationRoutes);
app.use("/api/streams", streamRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/results", resultRoutes);
app.use("/api/result-settings", resultSettingsRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/recent-activities", recentActivityRoutes);
app.use("/api/teachers", teacherRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/fee-structures", feeStructureRoutes);
app.use(
    "/api/student-financial-accounts",
    studentFinancialAccountRoutes
);
app.use("/api/financial-summary", financialSummaryRoutes);
app.use("/api/academic-analytics", academicAnalyticsRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/expense-categories", expenseCategoryRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use(
    "/api/payment-receipts",
    paymentReceiptRoutes
);

const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
    res.json({
        message: "WWS-EduSuite API is running",
    });
});

let httpServer = null;
let notificationWorker = null;
let shutdownInProgress = false;

const verifyRequiredMigrations = async () => {
    const result = await pool.query(
        `
        SELECT
            to_regclass('platform_subscription_action_audit')
                IS NOT NULL AS platform_audit_ready,

            to_regclass('notification_outbox')
                IS NOT NULL AS notification_outbox_ready,

            EXISTS (
                SELECT 1
                FROM information_schema.columns
                WHERE table_schema = ANY(current_schemas(false))
                  AND table_name = 'subscriptions'
                  AND column_name = 'trial_grace_extension_days'
            ) AS trial_grace_extension_ready;
        `
    );

    const readiness = result.rows[0];

    const missingMigrations = [];

    if (!readiness.platform_audit_ready) {
        missingMigrations.push("075");
    }

    if (!readiness.notification_outbox_ready) {
        missingMigrations.push("076");
    }

    if (!readiness.trial_grace_extension_ready) {
        missingMigrations.push("077");
    }

    if (missingMigrations.length > 0) {
        throw new Error(
            `Required database migrations are missing: ${missingMigrations.join(", ")}.`
        );
    }
};

const shutdown = async (signal) => {
    if (shutdownInProgress) {
        return;
    }

    shutdownInProgress = true;

    console.log(`Received ${signal}. Shutting down gracefully...`);

    try {
        if (httpServer?.listening) {
            await new Promise((resolve, reject) => {
                httpServer.close((error) => {
                    if (error) {
                        reject(error);
                        return;
                    }

                    resolve();
                });
            });

            console.log("HTTP server stopped.");
        }

        if (notificationWorker) {
            await notificationWorker.stop();
            notificationWorker = null;
        }

        await pool.end();

        console.log("Database connection pool closed.");
        console.log("Graceful shutdown completed.");

        process.exitCode = 0;
    } catch (error) {
        console.error(
            "Error during graceful shutdown:",
            error.message
        );

        process.exitCode = 1;
    }
};

process.on("SIGINT", () => {
    void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
    void shutdown("SIGTERM");
});

const startServer = async () => {
    try {
        await pool.query("SELECT NOW()");

        console.log("PostgreSQL database connected");

        await verifyRequiredMigrations();

        console.log("Required database migrations verified.");

        httpServer = app.listen(PORT, () => {
            console.log(`WWS-EduSuite is running on port ${PORT}`);

            notificationWorker = startNotificationWorker();
        });

        httpServer.on("error", (error) => {
            console.error(
                "HTTP server encountered an error:",
                error.message
            );

            void shutdown("HTTP server error");
        });
    } catch (error) {
        console.error(
            "WWS-EduSuite startup failed:",
            error.message
        );

        try {
            await pool.end();
        } catch (poolError) {
            console.error(
                "Could not close database pool:",
                poolError.message
            );
        }

        process.exitCode = 1;
    }
};

startServer();