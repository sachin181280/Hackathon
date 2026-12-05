# RoomCraft AI

AI interior restyling: upload a room photo, pick a theme, compare before and after, then brush over an item to change it.

## Run
```bash
npm install
npm run dev
```
With no keys the app serves clearly labelled demo results.

## Go live
1. Copy `.env.local.example` to `.env.local` and fill in all five values.
2. Run `supabase/setup.sql` in the Supabase SQL editor (creates the public `rooms` bucket and upload policy; re-run it if you ran the Phase 1 version, to allow `edited/`).
3. Restart `npm run dev`.

## API
`POST /api/restyle[?demo=true]` with `{ imageUrl, theme, preferences? }`.
`imageUrl` is a base64 data URL, or an https URL on your Supabase project or `images.unsplash.com`.
Returns `{ generatedImageUrl, extractedAnchors, synthesizedPrompt, demo }`.

`POST /api/customize[?demo=true]` with `{ currentImageUrl, instruction, maskBase64?, compositeHighlightBase64? }`.
Returns `{ editedImageUrl, appliedPrompt, demo }`. Demo mode returns the picture unchanged.

`GET /api/health` returns `{ hasGemini, hasCloudflare, hasSupabase }` (presence only); the header badge shows it.

## Before any public deployment
There is no auth or rate limiting: anyone who can reach the app can spend your Gemini and Cloudflare quota.
