import { Env, UserRole, GuildConfig } from "./types";

export async function getUserRole(
    userId: string,
    guildId: string,
    env: Env,
): Promise<UserRole | null> {
    const result = await env.DB.prepare(
        "SELECT * FROM user_roles WHERE user_id = ? AND guild_id = ?",
    )
        .bind(userId, guildId)
        .first<UserRole>();

    return result;
}

export async function createUserRole(
    userId: string,
    guildId: string,
    roleId: string,
    env: Env,
    roleName?: string,
): Promise<void> {
    await env.DB.prepare(
        "INSERT INTO user_roles (user_id, guild_id, role_id, role_name, created_at) VALUES (?, ?, ?, ?, ?)",
    )
        .bind(userId, guildId, roleId, roleName || null, Date.now())
        .run();
}

export async function deleteUserRole(userId: string, guildId: string, env: Env): Promise<void> {
    await env.DB.prepare("DELETE FROM user_roles WHERE user_id = ? AND guild_id = ?")
        .bind(userId, guildId)
        .run();
}

export async function getGuildConfig(guildId: string, env: Env): Promise<GuildConfig | null> {
    const result = await env.DB.prepare("SELECT * FROM guild_config WHERE guild_id = ?")
        .bind(guildId)
        .first<GuildConfig>();

    return result;
}

export async function updateUserRoleName(
    userId: string,
    guildId: string,
    roleName: string,
    env: Env,
): Promise<void> {
    await env.DB.prepare("UPDATE user_roles SET role_name = ? WHERE user_id = ? AND guild_id = ?")
        .bind(roleName, userId, guildId)
        .run();
}

export async function setRequiredRole(
    guildId: string,
    roleId: string | null,
    env: Env,
): Promise<void> {
    await env.DB.prepare(
        "INSERT INTO guild_config (guild_id, required_role_id, updated_at) VALUES (?, ?, ?) ON CONFLICT(guild_id) DO UPDATE SET required_role_id = ?, updated_at = ?",
    )
        .bind(guildId, roleId, Date.now(), roleId, Date.now())
        .run();
}
