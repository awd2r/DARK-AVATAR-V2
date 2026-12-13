# DARK AVATAR — Vercel edition

This version uses Discord HTTP Interactions, Vercel Functions, and Supabase Database + Storage. It does not run a permanent Discord Gateway connection and therefore cannot show a continuously-online presence. Slash commands and buttons work through Discord's interaction endpoint.

## Supabase setup
1. Create a project at https://supabase.com/
2. Run `supabase-schema.sql` in SQL Editor.
3. Create a Storage bucket named `gallery` and set it Public.
4. Copy Project URL and service_role key from Project Settings > API. Keep service_role secret.

## Vercel setup
Import the GitHub repository. Add Environment Variables:
DISCORD_TOKEN, DISCORD_PUBLIC_KEY, CLIENT_ID, GUILD_ID, ADMIN_IDS (your Discord user ID), SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_BUCKET=gallery.
Deploy. Endpoint: https://YOUR-PROJECT.vercel.app/api/interactions

## Discord setup
In Developer Portal > General Information copy Public Key. Set Interactions Endpoint URL to the Vercel endpoint and save. Invite app with bot + applications.commands scopes and permissions View Channels, Send Messages, Embed Links.

## Register commands
On a computer with Node.js 20+, run `npm install`, set DISCORD_TOKEN, CLIENT_ID and GUILD_ID in local environment, then `npm run register`. Never commit tokens or service role keys.

Commands: /add, /delete, /list, /panel. Admins are controlled by ADMIN_IDS and Discord Administrator permission.
