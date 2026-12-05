# RoomCraft AI

AI interior restyling: upload a room photo, pick a theme, compare before and after.

## Run
```bash
npm install
npm run dev
```
With no keys the app serves clearly labelled demo results.

## Go live
1. Copy `.env.local.example` to `.env.local` and fill in all five values.
2. Run `supabase/setup.sql` in the Supabase SQL editor (creates the public `rooms` bucket and upload policy).
3. Restart `npm run dev`.

## API
`POST /api/restyle[?demo=true]` with `{ imageUrl, theme, preferences?, width?, height? }`.
`imageUrl` is a base64 data URL, or an https URL on your Supabase project or `images.unsplash.com`.
Returns `{ generatedImageUrl, extractedAnchors, synthesizedPrompt, demo }`.

## Before any public deployment
There is no auth or rate limiting: anyone who can reach the app can spend your Gemini and Cloudflare quota.
