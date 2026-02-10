export interface Env {
    DB: D1Database;
    DISCORD_TOKEN: string;
    DISCORD_PUBLIC_KEY: string;
    DISCORD_APPLICATION_ID: string;
}

export interface DiscordInteraction {
    type: number;
    data?: {
        name: string;
        options?: InteractionOption[];
    };
    guild_id?: string;
    member?: {
        user: {
            id: string;
        };
        roles: string[];
        permissions?: string;
    };
    user?: {
        id: string;
    };
}

export interface InteractionOption {
    name: string;
    type: number;
    value?: string | number | boolean;
    options?: InteractionOption[];
}

export interface UserRole {
    user_id: string;
    guild_id: string;
    role_id: string;
    role_name: string | null;
    created_at: number;
}

export interface GuildConfig {
    guild_id: string;
    required_role_id: string | null;
    updated_at: number;
}

export interface DiscordRole {
    id: string;
    name: string;
    color: number;
    position: number;
    permissions: string;
}

export interface DiscordGuild {
    id: string;
    name: string;
    features: string[];
    roles: DiscordRole[];
}

export interface DiscordMember {
    user: {
        id: string;
        username: string;
    };
    roles: string[];
}
