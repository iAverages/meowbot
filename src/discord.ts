import { DiscordGuild, DiscordMember, DiscordRole, Env } from "./types";

const DISCORD_API_BASE = "https://discord.com/api/v10";

export async function discordRequest(
    endpoint: string,
    env: Env,
    options: RequestInit = {},
): Promise<Response> {
    const url = `${DISCORD_API_BASE}${endpoint}`;
    const response = await fetch(url, {
        ...options,
        headers: {
            Authorization: `Bot ${env.DISCORD_TOKEN}`,
            "Content-Type": "application/json",
            ...options.headers,
        },
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Discord API error: ${response.status} - ${text}`);
    }

    return response;
}

export async function getGuild(guildId: string, env: Env): Promise<DiscordGuild> {
    const response = await discordRequest(`/guilds/${guildId}`, env);
    return response.json();
}

export async function getGuildMember(
    guildId: string,
    userId: string,
    env: Env,
): Promise<DiscordMember> {
    const response = await discordRequest(`/guilds/${guildId}/members/${userId}`, env);
    return response.json();
}

export async function getGuildRoles(guildId: string, env: Env): Promise<DiscordRole[]> {
    const response = await discordRequest(`/guilds/${guildId}/roles`, env);
    return response.json();
}

export async function createRole(
    guildId: string,
    name: string,
    color: number,
    env: Env,
    icon?: string,
): Promise<DiscordRole> {
    const body: any = {
        name,
        color,
        permissions: "0",
        hoist: false,
        mentionable: false,
    };

    if (icon) {
        body.unicode_emoji = icon;
    }

    const response = await discordRequest(`/guilds/${guildId}/roles`, env, {
        method: "POST",
        body: JSON.stringify(body),
    });

    return response.json();
}

export async function updateRole(
    guildId: string,
    roleId: string,
    updates: { name?: string; color?: number; unicode_emoji?: string },
    env: Env,
): Promise<DiscordRole> {
    const response = await discordRequest(`/guilds/${guildId}/roles/${roleId}`, env, {
        method: "PATCH",
        body: JSON.stringify(updates),
    });
    return response.json();
}

export async function deleteRole(guildId: string, roleId: string, env: Env): Promise<void> {
    await discordRequest(`/guilds/${guildId}/roles/${roleId}`, env, {
        method: "DELETE",
    });
}

export async function addRoleToMember(
    guildId: string,
    userId: string,
    roleId: string,
    env: Env,
): Promise<void> {
    await discordRequest(`/guilds/${guildId}/members/${userId}/roles/${roleId}`, env, {
        method: "PUT",
    });
}

export async function removeRoleFromMember(
    guildId: string,
    userId: string,
    roleId: string,
    env: Env,
): Promise<void> {
    await discordRequest(`/guilds/${guildId}/members/${userId}/roles/${roleId}`, env, {
        method: "DELETE",
    });
}
