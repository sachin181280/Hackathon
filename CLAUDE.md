# RoomCraft AI

1-day hackathon MVP: AI interior design and real-time room customization.
Favor a working demo over completeness.

## Stack (locked)
- Next.js 14+ App Router, TypeScript, Tailwind CSS.
- UI: `shadcn/ui`, Neutral/Stone aesthetic, clean architectural styling.
- Storage: `@supabase/supabase-js`, public bucket `rooms` (`uploads/`, `generated/`, `edited/`).
- Vision and prompt orchestration: `@google/genai` ONLY (never `@google/generative-ai`).
  Models in order: `gemini-3.5-flash-lite`, `gemini-3-flash-preview`, `gemini-2.5-flash` on API `v1beta`
  (30s per attempt, one retry on timeout). If Gemini is temporarily unavailable, routes build a basic prompt and continue.
- Image generation/editing: Cloudflare Workers AI REST API.
  Restyle and edit model: `@cf/black-forest-labs/flux-2-klein-4b`, fallback `flux-2-klein-9b`.
  `multipart/form-data` only; input images must be smaller than 512x512 (output up to 768px).

## Constraints
- No login/auth. Sessions are a `session_id` in `localStorage`.
- Secrets (`GEMINI_API_KEY`, `CLOUDFLARE_*`) are server-only; never prefix with `NEXT_PUBLIC_`.
- Every AI route supports `?demo=true`, returning mock data without any API keys.
- Env vars are documented in `.env.local.example`.

## Routes
- `/` editorial homepage (`components/home/`), `/studio` the design studio (`components/studio/`).

## Phases
1. Core app + Stage 1 restyling (`POST /api/restyle`, studio UI, before/after slider).
2. "Brush Edit" (`POST /api/customize`): the brush tells Gemini what to target. FLUX has no mask or
   strength input, so its output is blended back onto the original inside Gemini's target box.

## Verify before calling work done
`npm run lint`, `npx tsc --noEmit`, `npm run build`.

@AGENTS.md
