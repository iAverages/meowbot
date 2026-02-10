import { verifyKey } from "discord-interactions";
import { Env, DiscordInteraction } from "./types";
import { handleColorCommand } from "./handlers/color";
import { handleConfigCommand } from "./handlers/config";

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        if (request.method !== "POST") {
            return new Response("Method not allowed", { status: 405 });
        }

        const signature = request.headers.get("X-Signature-Ed25519");
        const timestamp = request.headers.get("X-Signature-Timestamp");
        const body = await request.text();

        if (!signature || !timestamp) {
            return new Response("Missing signature headers", { status: 401 });
        }

        const isValid = await verifyKey(body, signature, timestamp, env.DISCORD_PUBLIC_KEY);
        if (!isValid) {
            return new Response("Invalid signature", { status: 401 });
        }

        const interaction: DiscordInteraction = JSON.parse(body);

        if (interaction.type === 1) {
            return Response.json({ type: 1 });
        }

        if (interaction.type === 2) {
            const commandName = interaction.data?.name;

            if (commandName === "color") {
                return await handleColorCommand(interaction, env);
            }

            if (commandName === "config") {
                return await handleConfigCommand(interaction, env);
            }

            return Response.json({
                type: 4,
                data: {
                    content: "Unknown command",
                    flags: 64,
                },
            });
        }

        return new Response("Unknown interaction type", { status: 400 });
    },
};
