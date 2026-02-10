# Meowbot - Discord Color Role Bot

A Discord bot that allows users to create and manage custom color roles, built on Cloudflare Workers.

## Features

- Create custom color roles with hex, RGB, or named colors
- Custom role names (or auto-generated from username)
- Rename your color role at any time
- Support for role gradients (requires server ROLE_ICONS feature)
- Support for role icons/emojis (requires server ROLE_ICONS feature)
- Shorthand hex colors (#f00 → #ff0000)
- One role per user enforcement
- Admin configuration for required roles
- Serverless deployment on Cloudflare Workers
- D1 database for persistent storage

## Setup

### Prerequisites

- Node.js 18+
- A Discord bot application
- A Cloudflare account

### 1. Create Discord Bot

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application
3. Go to "Bot" section and create a bot
4. Copy the bot token
5. Go to "General Information" and copy:
   - Application ID
   - Public Key

### 2. Configure Cloudflare

1. Install Wrangler: `npm install -g wrangler`
2. Login: `wrangler login`
3. Create D1 database:
   ```bash
   wrangler d1 create meowbot-db
   ```
4. Copy the database ID and update `wrangler.toml`

### 3. Install Dependencies

```bash
pnpm install
```

### 4. Configure Local Environment

1. Copy `.dev.vars.example` to `.dev.vars`
2. Fill in your Discord bot credentials:
   ```
   DISCORD_TOKEN=your_bot_token
   DISCORD_PUBLIC_KEY=your_public_key
   DISCORD_APPLICATION_ID=your_application_id
   ```

### 5. Configure Production Secrets

Set secrets for production deployment:

```bash
pnpm wrangler secret put DISCORD_TOKEN
pnpm wrangler secret put DISCORD_PUBLIC_KEY
pnpm wrangler secret put DISCORD_APPLICATION_ID
```

You'll be prompted to enter each value. These are encrypted and never visible in your code.

### 6. Initialize Database

For new installations:
```bash
pnpm wrangler d1 execute meowbot-db --file=schema.sql
```

For existing databases (migration):
```bash
pnpm wrangler d1 execute meowbot-db --file=migrations/001_add_role_name.sql
```

### 7. Register Commands

For local development (uses `.dev.vars`):
```bash
pnpm run register
```

For production (uses secrets):
```bash
DISCORD_TOKEN=<token> DISCORD_APPLICATION_ID=<id> pnpm run register
```

### 8. Deploy

```bash
pnpm run deploy
```

### 8. Configure Discord

1. Go to your Discord application in the Developer Portal
2. Go to "General Information"
3. Set the Interactions Endpoint URL to your Worker URL (e.g., `https://meowbot.your-subdomain.workers.dev`)
4. Invite the bot to your server with the `applications.commands` and `bot` scopes
5. Grant the bot `Manage Roles` permission

## Usage

### For Server Members

#### Create a Color Role

Basic usage:
```
/color create color:#FF0000
/color create color:#f00
/color create color:red
/color create color:rgb(255,0,0)
```

With custom name:
```
/color create color:#FF0000 name:My Cool Role
```

With gradient (requires ROLE_ICONS):
```
/color create color:#FF0000 gradient_color:#0000FF
```

With icon (requires ROLE_ICONS):
```
/color create color:#FF0000 icon:🎨
```

All options combined:
```
/color create color:#FF0000 name:Rainbow gradient_color:#0000FF icon:🌈
```

#### Rename Your Color Role

```
/color rename name:New Role Name
```

#### Delete Your Color Role

```
/color delete
```

### For Server Admins

#### Set Required Role

Configure which role is required to create color roles:

```
/config set-required-role role:@Member
```

## Development

### Local Development

```bash
pnpm run dev
```

This automatically loads secrets from `.dev.vars` file.

### Managing Secrets

**List secrets:**
```bash
pnpm wrangler secret list
```

**Update a secret:**
```bash
pnpm wrangler secret put DISCORD_TOKEN
```

**Delete a secret:**
```bash
pnpm wrangler secret delete DISCORD_TOKEN
```

**Note:** Changes to secrets require redeployment to take effect.

### Testing

Use [ngrok](https://ngrok.com/) or Cloudflare Tunnel to expose your local server to Discord for testing interactions.

## Architecture

- **Runtime**: Cloudflare Workers (serverless)
- **Database**: Cloudflare D1 (SQLite)
- **Language**: TypeScript
- **Framework**: None (vanilla Worker API)

## File Structure

```
meowbot/
├── src/
│   ├── index.ts              # Worker entry point
│   ├── commands.ts           # Command definitions
│   ├── types.ts              # TypeScript types
│   ├── discord.ts            # Discord API wrapper
│   ├── db.ts                 # Database queries
│   ├── utils.ts              # Helper functions
│   └── handlers/
│       ├── color.ts          # Color role commands
│       └── config.ts         # Configuration commands
├── scripts/
│   └── register-commands.ts  # Command registration script
├── schema.sql                # Database schema
├── wrangler.toml            # Cloudflare config
├── package.json
└── tsconfig.json
```

## Troubleshooting

### Commands not appearing

Run the registration script again:
```bash
npm run register
```

### Bot not responding

Check that:
1. The Interactions Endpoint URL is correctly configured
2. The bot has `Manage Roles` permission
3. The bot's role is above the custom color roles in the role hierarchy

### Database errors

Reinitialize the database:
```bash
wrangler d1 execute meowbot-db --file=schema.sql
```

## License

MIT
