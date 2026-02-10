CREATE TABLE IF NOT EXISTS user_roles (
  user_id TEXT NOT NULL,
  guild_id TEXT NOT NULL,
  role_id TEXT NOT NULL,
  role_name TEXT,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, guild_id)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_guild ON user_roles(guild_id);

CREATE TABLE IF NOT EXISTS guild_config (
  guild_id TEXT PRIMARY KEY,
  required_role_id TEXT,
  updated_at INTEGER NOT NULL
);
