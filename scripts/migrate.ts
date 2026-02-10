import { execSync } from "child_process";
import { existsSync, readdirSync } from "fs";
import { join } from "path";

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

function getMigrations(): string[] {
    const migrationsDir = join(process.cwd(), "migrations");
    if (!existsSync(migrationsDir)) {
        log("No migrations directory found", "warning");
        return [];
    }

    return readdirSync(migrationsDir)
        .filter((file) => file.endsWith(".sql"))
        .sort();
}

async function runMigrations() {
    console.log("\n📦 Running database migrations...\n");

    const migrations = getMigrations();

    if (migrations.length === 0) {
        log("No migrations found", "info");
        return;
    }

    log(`Found ${migrations.length} migration(s)`, "info");

    for (const migration of migrations) {
        const migrationPath = join(process.cwd(), "migrations", migration);
        log(`Running: ${migration}`, "info");

        try {
            execSync(`pnpm wrangler d1 execute meowbot-db --file=${migrationPath}`, {
                stdio: "inherit",
            });
            log(`${migration} applied successfully`, "success");
        } catch (error) {
            log(`${migration} failed or already applied`, "warning");
        }
    }

    console.log("\n✨ Migration complete!\n");
}

runMigrations().catch((error) => {
    console.error("\n❌ Migration failed\n");
    console.error(error);
    process.exit(1);
});
