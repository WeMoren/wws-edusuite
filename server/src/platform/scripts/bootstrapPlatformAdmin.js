
import "dotenv/config";

import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import argon2 from "argon2";
import pool from "../../config/db.js";

const MIN_PASSWORD_LENGTH = 14;

const askHidden = (prompt) =>
    new Promise((resolve, reject) => {
        if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
            reject(new Error("Password input requires an interactive terminal."));
            return;
        }

        stdout.write(prompt);

        let password = "";

        const cleanup = () => {
            stdin.removeListener("data", handleInput);
            stdin.setRawMode(false);
            stdin.pause();
            stdout.write("\n");
        };

        const handleInput = (chunk) => {
            for (const character of chunk.toString("utf8")) {
                if (character === "\u0003") {
                    cleanup();
                    reject(new Error("Bootstrap cancelled."));
                    return;
                }

                if (character === "\r" || character === "\n") {
                    cleanup();
                    resolve(password);
                    return;
                }

                if (character === "\u007f" || character === "\b") {
                    password = password.slice(0, -1);
                    continue;
                }

                if (character >= " " && character !== "\u007f") {
                    password += character;
                }
            }
        };

        stdin.setRawMode(true);
        stdin.resume();
        stdin.on("data", handleInput);
    });

const validatePassword = (password) => {
    return (
        password.length >= MIN_PASSWORD_LENGTH &&
        /[a-z]/.test(password) &&
        /[A-Z]/.test(password) &&
        /[0-9]/.test(password) &&
        /[^A-Za-z0-9]/.test(password)
    );
};

const bootstrap = async () => {
    const rl = readline.createInterface({ input: stdin, output: stdout });

    let firstName;
    let lastName;
    let email;
    let password;
    let confirmation;

    try {
        console.log("\nWWS-EduSuite Platform Administrator Bootstrap\n");

        firstName = (await rl.question("First name: ")).trim();
        lastName = (await rl.question("Last name: ")).trim();
        email = (await rl.question("Email address: ")).trim().toLowerCase();
    } finally {
        rl.close();
    }

    if (!firstName || !lastName) {
        throw new Error("First name and last name are required.");
    }

    if (
        firstName.length > 100 ||
        lastName.length > 100 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        email.length > 255
    ) {
        throw new Error("Please provide valid administrator details.");
    }

    password = await askHidden("Password (hidden): ");
    confirmation = await askHidden("Confirm password (hidden): ");

    if (password !== confirmation) {
        throw new Error("Passwords do not match.");
    }

    if (!validatePassword(password)) {
        throw new Error(
            "Password must contain at least 14 characters, including uppercase, lowercase, a number, and a symbol."
        );
    }

    const passwordHash = await argon2.hash(password, {
        type: argon2.argon2id,
        memoryCost: 19456,
        timeCost: 2,
        parallelism: 1,
    });

    password = null;
    confirmation = null;

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Serialize bootstrap attempts to prevent concurrent first-admin creation.
        await client.query(
            "SELECT pg_advisory_xact_lock(hashtext('wws_edusuite_platform_bootstrap'))"
        );

        const existingAdmins = await client.query(
            "SELECT id FROM platform_admins LIMIT 1"
        );

        if (existingAdmins.rows.length > 0) {
            throw new Error(
                "A platform administrator already exists. Bootstrap is disabled."
            );
        }

        const roleResult = await client.query(
            `SELECT id FROM platform_roles
             WHERE code = 'platform_owner' AND is_system = TRUE
             FOR SHARE`
        );

        if (roleResult.rows.length !== 1) {
            throw new Error(
                "The platform_owner system role is missing. Apply migration 073 first."
            );
        }

        const adminResult = await client.query(
            `INSERT INTO platform_admins
                (first_name, last_name, email, password_hash, status, password_changed_at)
             VALUES ($1, $2, $3, $4, 'active', NOW())
             RETURNING id, first_name, last_name, email`,
            [firstName, lastName, email, passwordHash]
        );

        await client.query(
            `INSERT INTO platform_admin_roles (admin_id, role_id)
             VALUES ($1, $2)`,
            [adminResult.rows[0].id, roleResult.rows[0].id]
        );

        await client.query("COMMIT");

        const admin = adminResult.rows[0];

        console.log("\nPlatform administrator created successfully.");
        console.log(`Name: ${admin.first_name} ${admin.last_name}`);
        console.log(`Email: ${admin.email}`);
        console.log("Role: platform_owner");
        console.log("\nYou can now sign in through the platform login page.");
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

bootstrap()
    .catch((error) => {
        console.error("\nBootstrap failed:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await pool.end();
    });
