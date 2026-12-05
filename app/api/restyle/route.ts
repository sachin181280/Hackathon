import { NextResponse, type NextRequest } from "next/server";
import { fail, isDemo, readJson, toErrorResponse } from "@/lib/server/api";
import { editImage } from "@/lib/server/cloudflare";
import { demoRestyle } from "@/lib/server/demo";
import { fallbackRestyle } from "@/lib/server/fallback";
import { analyzeRoom, GeminiConfigError } from "@/lib/server/gemini";
import { loadInputImage } from "@/lib/server/input-image";
import { uploadToRooms } from "@/lib/supabase";
import type { RestyleRequest, RestyleResponse } from "@/lib/types";

export const maxDuration = 300;

export async function POST(request: NextRequest) {
  const body = await readJson<RestyleRequest>(request);
  if (!body) return fail(400, "Request body must be JSON.");

  const { imageUrl, theme } = body;
  const preferences =
    typeof body.preferences === "string" ? body.preferences.trim().slice(0, 300) : "";
  if (typeof imageUrl !== "string" || !imageUrl) return fail(400, "imageUrl is required.");
  if (typeof theme !== "string" || !theme || theme.length > 80) {
    return fail(400, "theme is required.");
  }

  if (isDemo(request)) {
    return NextResponse.json<RestyleResponse>(demoRestyle(theme, preferences));
  }

  try {
    const input = await loadInputImage(imageUrl);
    let analysis;
    let usedFallback = false;
    try {
      analysis = await analyzeRoom(input, theme, preferences);
    } catch (error) {
      if (error instanceof GeminiConfigError) throw error;
      console.warn("Gemini unavailable; using a basic restyle prompt.", error);
      analysis = fallbackRestyle(theme, preferences);
      usedFallback = true;
    }
    const { anchors, prompt } = analysis;
    const png = await editImage(prompt, input);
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
      usedFallback,
    });
  } catch (error) {
    return toErrorResponse(error, "Restyle");
  }
}
