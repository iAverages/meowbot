import { COMMANDS } from "../src/commands";

const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const APPLICATION_ID = process.env.DISCORD_APPLICATION_ID;

if (!DISCORD_TOKEN || !APPLICATION_ID) {
    console.error("Missing DISCORD_TOKEN or DISCORD_APPLICATION_ID environment variables");
    process.exit(1);
}

const url = `https://discord.com/api/v10/applications/${APPLICATION_ID}/commands`;

async function registerCommands() {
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
            console.error("Failed to register commands:", error);
            process.exit(1);
        }

        const data = await response.json();
        console.log("Successfully registered commands:", data);
    } catch (error) {
        console.error("Error registering commands:", error);
        process.exit(1);
    }
}

registerCommands();
