import { execSync } from "child_process";
import { readFileSync, existsSync, readdirSync, statSync } from "fs";
import { join } from "path";

const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const APPLICATION_ID = process.env.DISCORD_APPLICATION_ID;

interface DeployOptions {
    skipMigrations?: boolean;
    skipCommands?: boolean;
}

function log(message: string, type: "info" | "success" | "error" | "warning" = "info") {
    const colors = {
        info: "\x1b[36m",
        success: "\x1b[32m",
        error: "\x1b[31m",
        warning: "\x1b[33m",
    };
    const reset = "\x1b[0m";
    const symbols = {
        info: "ℹ",
        success: "✓",
        error: "✗",
        warning: "⚠",
    };
    console.log(`${colors[type]}${symbols[type]} ${message}${reset}`);
}

function exec(command: string, description: string) {
    try {
        log(description, "info");
        execSync(command, { stdio: "inherit" });
        log(`${description} - Done`, "success");
        return true;
    } catch (error) {
        log(`${description} - Failed`, "error");
        throw error;
    }
}

function getMigrations(): string[] {
    const migrationsDir = join(process.cwd(), "migrations");
    if (!existsSync(migrationsDir)) {
        return [];
    }

    return readdirSync(migrationsDir)
        .filter((file) => file.endsWith(".sql"))
        .sort();
}

async function runMigrations() {
    const migrations = getMigrations();

    if (migrations.length === 0) {
        log("No migrations found", "info");
        return;
    }

    log(`Found ${migrations.length} migration(s)`, "info");

    for (const migration of migrations) {
        const migrationPath = join(process.cwd(), "migrations", migration);
        try {
            exec(
                `pnpm wrangler d1 execute meowbot-db --file=${migrationPath}`,
                `Running migration: ${migration}`,
            );
        } catch (error) {
            log(`Migration ${migration} may have already been applied`, "warning");
        }
    }
}

async function registerCommands() {
    if (!DISCORD_TOKEN || !APPLICATION_ID) {
        log("Missing DISCORD_TOKEN or DISCORD_APPLICATION_ID", "warning");
        log("Skipping command registration", "warning");
        return;
    }

    const { COMMANDS } = await import("../src/commands.js");
    const url = `https://discord.com/api/v10/applications/${APPLICATION_ID}/commands`;

    log("Registering Discord commands...", "info");

    try {
        const response = await fetch(url, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bot ${DISCORD_TOKEN}`,
            },
            body: JSON.stringify(COMMANDS),
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(`Failed to register commands: ${error}`);
        }

        const data = await response.json();
        log(`Successfully registered ${data.length} command(s)`, "success");
    } catch (error) {
        log("Failed to register commands", "error");
        throw error;
    }
}

async function checkEnvironment() {
    log("Checking environment...", "info");

    const wranglerConfig = readFileSync(join(process.cwd(), "wrangler.toml"), "utf-8");

    if (!wranglerConfig.includes("database_id")) {
        log("Database ID not configured in wrangler.toml", "error");
        log("Run: pnpm wrangler d1 create meowbot-db", "info");
        throw new Error("Database not configured");
    }

    const hasDevVars = existsSync(join(process.cwd(), ".dev.vars"));
    if (!hasDevVars && (!DISCORD_TOKEN || !APPLICATION_ID)) {
        log("Missing .dev.vars file or environment variables", "warning");
        log("Command registration may fail", "warning");
    }

    log("Environment check passed", "success");
}

async function deploy(options: DeployOptions = {}) {
    console.log("\n🚀 Starting deployment process...\n");

    try {
        await checkEnvironment();

        if (!options.skipMigrations) {
            console.log("\n📦 Running database migrations...\n");
            await runMigrations();
        } else {
            log("Skipping migrations", "warning");
        }

        if (!options.skipCommands) {
            console.log("\n🤖 Registering Discord commands...\n");
            try {
                await registerCommands();
            } catch (error) {
                log("Command registration failed, but continuing deployment", "warning");
            }
        } else {
            log("Skipping command registration", "warning");
        }

        console.log("\n☁️  Deploying to Cloudflare Workers...\n");
        exec("pnpm wrangler deploy", "Deploying worker");

        console.log("\n✨ Deployment complete!\n");
        log("Your bot is now live", "success");

        console.log("\nNext steps:");
        console.log("  1. Update your Discord bot's Interactions Endpoint URL");
        console.log("  2. Test your bot in a Discord server");
        console.log("  3. Check logs with: pnpm wrangler tail\n");
    } catch (error) {
        console.error("\n❌ Deployment failed\n");
        process.exit(1);
    }
}

// Parse command line arguments
const args = process.argv.slice(2);
const options: DeployOptions = {
    skipMigrations: args.includes("--skip-migrations"),
    skipCommands: args.includes("--skip-commands"),
};

deploy(options);
