# RoomCraft AI

1-day hackathon MVP: AI interior design and real-time room customization.
Favor a working demo over completeness.

## Stack (locked)
- Next.js 14+ App Router, TypeScript, Tailwind CSS.
- UI: `shadcn/ui`, Neutral/Stone aesthetic, clean architectural styling.
- Storage: `@supabase/supabase-js`, public bucket `rooms` (`uploads/`, `generated/`).
- Vision and prompt orchestration: `@google/genai` ONLY (never `@google/generative-ai`).
  Model `gemini-2.5-flash-lite`, fallback `gemini-3.5-flash-lite`.
- Image generation/editing: Cloudflare Workers AI REST API.
  Restyle model: `@cf/runwayml/stable-diffusion-v1-5-img2img`.

## Constraints
- No login/auth. Sessions are a `session_id` in `localStorage`.
- Secrets (`GEMINI_API_KEY`, `CLOUDFLARE_*`) are server-only; never prefix with `NEXT_PUBLIC_`.
- Every AI route supports `?demo=true`, returning mock data without any API keys.
- Env vars are documented in `.env.local.example`.

## Phases
1. Core app + Stage 1 restyling (`POST /api/restyle`, studio UI, before/after slider).
2. "Customize Specific Item (Brush Edit)": masked item editing. Not built yet.

## Verify before calling work done
`npm run lint`, `npx tsc --noEmit`, `npm run build`.

@AGENTS.md
