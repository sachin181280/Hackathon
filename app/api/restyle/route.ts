import { NextResponse, type NextRequest } from "next/server";
import { restyleImage } from "@/lib/server/cloudflare";
import { demoRestyle } from "@/lib/server/demo";
import { missingEnv } from "@/lib/server/env";
import { HttpError } from "@/lib/server/errors";
import { analyzeRoom } from "@/lib/server/gemini";
import { loadInputImage } from "@/lib/server/input-image";
import { uploadToRooms } from "@/lib/supabase";
import type { ApiError, RestyleRequest, RestyleResponse } from "@/lib/types";

export const maxDuration = 120;

const fail = (status: number, error: string) =>
  NextResponse.json<ApiError>({ error }, { status });

export async function POST(request: NextRequest) {
  let body: Partial<RestyleRequest>;
  try {
    body = (await request.json()) ?? {};
  } catch {
    return fail(400, "Request body must be JSON.");
  }

  const { imageUrl, theme, width, height } = body;
  const preferences =
    typeof body.preferences === "string" ? body.preferences.trim().slice(0, 300) : "";
  if (typeof imageUrl !== "string" || !imageUrl) return fail(400, "imageUrl is required.");
  if (typeof theme !== "string" || !theme || theme.length > 80) {
    return fail(400, "theme is required.");
  }

  const missing = missingEnv();
  if (request.nextUrl.searchParams.get("demo") === "true" || missing.length > 0) {
    if (missing.length > 0) console.warn(`Demo response; missing env: ${missing.join(", ")}`);
    return NextResponse.json<RestyleResponse>(demoRestyle(theme, preferences));
  }

  try {
    const input = await loadInputImage(imageUrl);
    const { anchors, prompt } = await analyzeRoom(input, theme, preferences);
    const png = await restyleImage({
      prompt,
      image: input.bytes,
      width: Number(width) || undefined,
      height: Number(height) || undefined,
    });
    const generatedImageUrl = await uploadToRooms(
      `generated/${Date.now()}.png`,
      png,
      "image/png",
    );
    return NextResponse.json<RestyleResponse>({
      generatedImageUrl,
      extractedAnchors: anchors,
      synthesizedPrompt: prompt,
      demo: false,
    });
  } catch (error) {
    if (error instanceof HttpError) return fail(error.status, error.message);
    console.error("Restyle failed:", error);
    return fail(502, "Restyle failed. Check the server logs, or switch on Demo Fallback Mode.");
  }
}
