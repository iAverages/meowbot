import { Env, DiscordInteraction } from "../types";
import {
    getUserRole,
    createUserRole,
    deleteUserRole,
    getGuildConfig,
    updateUserRoleName,
} from "../db";
import {
    getGuildMember,
    getGuild,
    createRole,
    deleteRole,
    addRoleToMember,
    removeRoleFromMember,
    updateRole,
} from "../discord";
import { parseColor } from "../utils";

export async function handleColorCommand(
    interaction: DiscordInteraction,
    env: Env,
): Promise<Response> {
    const subcommand = interaction.data?.options?.[0]?.name;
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

    if (subcommand === "create") {
        return await handleColorCreate(interaction, guildId, userId, env);
    }

    if (subcommand === "edit") {
        return await handleColorEdit(interaction, guildId, userId, env);
    }

    if (subcommand === "rename") {
        return await handleColorRename(interaction, guildId, userId, env);
    }

    if (subcommand === "delete") {
        return await handleColorDelete(interaction, guildId, userId, env);
    }

    return Response.json({
        type: 4,
        data: {
            content: "Unknown subcommand.",
            flags: 64,
        },
    });
}

async function handleColorCreate(
    interaction: DiscordInteraction,
    guildId: string,
    userId: string,
    env: Env,
): Promise<Response> {
    const config = await getGuildConfig(guildId, env);
    if (!config?.required_role_id) {
        return Response.json({
            type: 4,
            data: {
                content:
                    "This server has not configured a required role. Ask an admin to use `/config set-required-role`.",
                flags: 64,
            },
        });
    }

    const member = await getGuildMember(guildId, userId, env);
    if (!member.roles.includes(config.required_role_id)) {
        return Response.json({
            type: 4,
            data: {
                content: "You do not have permission to create a color role.",
                flags: 64,
            },
        });
    }

    const existingRole = await getUserRole(userId, guildId, env);
    if (existingRole) {
        return Response.json({
            type: 4,
            data: {
                content: "You already have a color role. Delete it first with `/color delete`.",
                flags: 64,
            },
        });
    }

    const options = interaction.data?.options?.[0]?.options || [];
    const colorOption = options.find((opt: { name: string }) => opt.name === "color");
    const nameOption = options.find((opt: { name: string }) => opt.name === "name");
    const gradientOption = options.find((opt: { name: string }) => opt.name === "gradient_color");
    const iconOption = options.find((opt: { name: string }) => opt.name === "icon");

    if (!colorOption?.value || typeof colorOption.value !== "string") {
        return Response.json({
            type: 4,
            data: {
                content: "Invalid color provided.",
                flags: 64,
            },
        });
    }

    const colorValue = parseColor(colorOption.value);
    if (colorValue === null) {
        return Response.json({
            type: 4,
            data: {
                content:
                    "Invalid color format. Use hex (#FF0000), rgb (rgb(255,0,0)), or color name (red).",
                flags: 64,
            },
        });
    }

    const guild = await getGuild(guildId, env);
    let icon: string | undefined;

    if (gradientOption?.value || iconOption?.value) {
        if (!guild.features.includes("ROLE_ICONS")) {
            return Response.json({
                type: 4,
                data: {
                    content: "This server does not support role icons or gradients.",
                    flags: 64,
                },
            });
        }

        if (iconOption?.value && typeof iconOption.value === "string") {
            icon = iconOption.value;
        }
    }

    const customName =
        nameOption?.value && typeof nameOption.value === "string" ? nameOption.value : null;
    const roleName = customName || `${member.user.username}'s color`;
    const role = await createRole(guildId, roleName, colorValue, env, icon);

    await addRoleToMember(guildId, userId, role.id, env);
    await createUserRole(userId, guildId, role.id, env, customName || undefined);

    return Response.json({
        type: 4,
        data: {
            content: `Successfully created your color role!`,
        },
    });
}

async function handleColorDelete(
    interaction: DiscordInteraction,
    guildId: string,
    userId: string,
    env: Env,
): Promise<Response> {
    const existingRole = await getUserRole(userId, guildId, env);
    if (!existingRole) {
        return Response.json({
            type: 4,
            data: {
                content: "You do not have a color role to delete.",
                flags: 64,
            },
        });
    }

    await removeRoleFromMember(guildId, userId, existingRole.role_id, env);
    await deleteRole(guildId, existingRole.role_id, env);
    await deleteUserRole(userId, guildId, env);

    return Response.json({
        type: 4,
        data: {
            content: "Successfully deleted your color role.",
        },
    });
}

async function handleColorEdit(
    interaction: DiscordInteraction,
    guildId: string,
    userId: string,
    env: Env,
): Promise<Response> {
    const existingRole = await getUserRole(userId, guildId, env);
    if (!existingRole) {
        return Response.json({
            type: 4,
            data: {
                content: "You do not have a color role to edit.",
                flags: 64,
            },
        });
    }

    const options = interaction.data?.options?.[0]?.options || [];
    const colorOption = options.find((opt: { name: string }) => opt.name === "color");
    const gradientOption = options.find((opt: { name: string }) => opt.name === "gradient_color");
    const iconOption = options.find((opt: { name: string }) => opt.name === "icon");

    if (!colorOption && !gradientOption && !iconOption) {
        return Response.json({
            type: 4,
            data: {
                content:
                    "You must provide at least one option to edit (color, gradient_color, or icon).",
                flags: 64,
            },
        });
    }

    const updates: { color?: number; unicode_emoji?: string } = {};

    if (colorOption?.value && typeof colorOption.value === "string") {
        const colorValue = parseColor(colorOption.value);
        if (colorValue === null) {
            return Response.json({
                type: 4,
                data: {
                    content:
                        "Invalid color format. Use hex (#FF0000), rgb (rgb(255,0,0)), or color name (red).",
                    flags: 64,
                },
            });
        }
        updates.color = colorValue;
    }

    if (gradientOption?.value || iconOption?.value) {
        const guild = await getGuild(guildId, env);
        if (!guild.features.includes("ROLE_ICONS")) {
            return Response.json({
                type: 4,
                data: {
                    content: "This server does not support role icons or gradients.",
                    flags: 64,
                },
            });
        }

        if (iconOption?.value && typeof iconOption.value === "string") {
            updates.unicode_emoji = iconOption.value;
        }
    }

    await updateRole(guildId, existingRole.role_id, updates, env);

    const changes = [];
    if (updates.color !== undefined) changes.push("color");
    if (updates.unicode_emoji !== undefined) changes.push("icon");

    return Response.json({
        type: 4,
        data: {
            content: `Successfully updated your role's ${changes.join(" and ")}.`,
        },
    });
}

async function handleColorRename(
    interaction: DiscordInteraction,
    guildId: string,
    userId: string,
    env: Env,
): Promise<Response> {
    const existingRole = await getUserRole(userId, guildId, env);
    if (!existingRole) {
        return Response.json({
            type: 4,
            data: {
                content: "You do not have a color role to rename.",
                flags: 64,
            },
        });
    }

    const options = interaction.data?.options?.[0]?.options || [];
    const nameOption = options.find((opt: { name: string }) => opt.name === "name");

    if (!nameOption?.value || typeof nameOption.value !== "string") {
        return Response.json({
            type: 4,
            data: {
                content: "Invalid name provided.",
                flags: 64,
            },
        });
    }

    const newName = nameOption.value.trim();
    if (newName.length < 1 || newName.length > 100) {
        return Response.json({
            type: 4,
            data: {
                content: "Role name must be between 1 and 100 characters.",
                flags: 64,
            },
        });
    }

    await updateRole(guildId, existingRole.role_id, { name: newName }, env);
    await updateUserRoleName(userId, guildId, newName, env);

    return Response.json({
        type: 4,
        data: {
            content: `Successfully renamed your color role to "${newName}".`,
        },
    });
}
