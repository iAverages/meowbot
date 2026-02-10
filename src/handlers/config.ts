import { Env, DiscordInteraction } from "../types";
import { setRequiredRole } from "../db";
import { hasAdminPermission } from "../utils";

export async function handleConfigCommand(
    interaction: DiscordInteraction,
    env: Env,
): Promise<Response> {
    const guildId = interaction.guild_id;
    const userId = interaction.member?.user?.id || interaction.user?.id;

    if (!guildId || !userId) {
        return Response.json({
            type: 4,
            data: {
                content: "This command can only be used in a server.",
                flags: 64,
            },
        });
    }

    if (!hasAdminPermission(interaction)) {
        return Response.json({
            type: 4,
            data: {
                content: "You need Administrator permission to use this command.",
                flags: 64,
            },
        });
    }

    const subcommand = interaction.data?.options?.[0]?.name;

    if (subcommand === "set-required-role") {
        return await handleSetRequiredRole(interaction, guildId, env);
    }

    return Response.json({
        type: 4,
        data: {
            content: "Unknown subcommand.",
            flags: 64,
        },
    });
}

async function handleSetRequiredRole(
    interaction: DiscordInteraction,
    guildId: string,
    env: Env,
): Promise<Response> {
    const options = interaction.data?.options?.[0]?.options || [];
    const roleOption = options.find((opt: { name: string }) => opt.name === "role");

    if (!roleOption?.value || typeof roleOption.value !== "string") {
        return Response.json({
            type: 4,
            data: {
                content: "Invalid role provided.",
                flags: 64,
            },
        });
    }

    const roleId = roleOption.value;
    await setRequiredRole(guildId, roleId, env);

    return Response.json({
        type: 4,
        data: {
            content: `Successfully set the required role to <@&${roleId}>.`,
        },
    });
}
