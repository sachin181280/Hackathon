import { NextResponse } from "next/server";
import { missingEnv } from "@/lib/server/env";
import type { HealthResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Reports which keys are present (never their values, and not whether they work). */
export function GET() {
  const missing = missingEnv();
  const has = (prefix: string) => !missing.some((name) => name.includes(prefix));
  return NextResponse.json<HealthResponse>({
    hasGemini: has("GEMINI"),
    hasCloudflare: has("CLOUDFLARE"),
    hasSupabase: has("SUPABASE"),
  });
}
