# Deployment Guide

## Quick Start

For most deployments, simply run:

```bash
pnpm run deploy
```

This handles everything automatically:

- [x] Database migrations
- [x] Command registration
- [x] Worker deployment

## Common Scenarios

### First Time Deployment

```bash
pnpm wrangler secret put DISCORD_TOKEN
pnpm wrangler secret put DISCORD_PUBLIC_KEY
pnpm wrangler secret put DISCORD_APPLICATION_ID

pnpm run deploy
```

### After Database Schema Changes

```bash
# 1. Create migration file in migrations/
# migrations/00X_description.sql

# 2. Deploy (migrations run automatically)
pnpm run deploy
```

### Testing Migrations Only

```bash
pnpm run migrate
```

### Testing Command Registration Only

```bash
pnpm run register
```

## Environment Variables

### Required for Deployment

- `DISCORD_TOKEN` - Bot token from Discord Developer Portal
- `DISCORD_PUBLIC_KEY` - Public key from Discord Developer Portal
- `DISCORD_APPLICATION_ID` - Application ID from Discord Developer Portal

### Local Development (.dev.vars)

```env
DISCORD_TOKEN=your_bot_token_here
DISCORD_PUBLIC_KEY=your_public_key_here
DISCORD_APPLICATION_ID=your_application_id_here
```

### Production (Cloudflare Secrets)

```bash
echo "your_token" | pnpm wrangler secret put DISCORD_TOKEN
echo "your_key" | pnpm wrangler secret put DISCORD_PUBLIC_KEY
echo "your_id" | pnpm wrangler secret put DISCORD_APPLICATION_ID
```

## Troubleshooting

### "Database ID not configured"

Update `wrangler.toml` with your D1 database ID:

```bash
pnpm wrangler d1 create meowbot-db
# Copy the database_id to wrangler.toml
```

### "Failed to register commands"

Set them in your environment:

```bash

DISCORD_TOKEN="your_token" DISCORD_APPLICATION_ID="your_app_id" pnpm run register

# or

export DISCORD_TOKEN="your_token"
export DISCORD_APPLICATION_ID="your_app_id"
pnpm run register
```

### "Migration failed or already applied"

This warning is normal if you've already run the migration. The script continues with deployment.

To re-run migrations from scratch (destroys data):

```bash
pnpm wrangler d1 execute meowbot-db --command="DROP TABLE IF EXISTS user_roles; DROP TABLE IF EXISTS guild_config;"
pnpm wrangler d1 execute meowbot-db --file=schema.sql
```

### Commands not updating in Discord

Discord caches commands. To force refresh:

1. Re-run command registration:

    ```bash
    pnpm run register
    ```

2. Restart your Discord client (Ctrl+R or Cmd+R)

3. If still not working, check Discord Developer Portal > Bot > Reset Token (this invalidates old tokens)

## Checking Deployment Status

### View Worker Logs

```bash
pnpm wrangler tail
```

### Test Worker Endpoint

```bash
curl https://meowbot.your-subdomain.workers.dev
```

Should return: `Method not allowed` (405) - this is correct! The worker only accepts POST requests from Discord.
