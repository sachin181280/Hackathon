import { NextResponse, type NextRequest } from "next/server";
import { fail, isDemo, readJson, toErrorResponse } from "@/lib/server/api";
import { editImage } from "@/lib/server/cloudflare";
import { demoRestyle } from "@/lib/server/demo";
import { analyzeRoom } from "@/lib/server/gemini";
import { loadInputImage } from "@/lib/server/input-image";
import { uploadToRooms } from "@/lib/supabase";
import type { RestyleRequest, RestyleResponse } from "@/lib/types";

export const maxDuration = 180;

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
    const { anchors, prompt } = await analyzeRoom(input, theme, preferences);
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
    });
  } catch (error) {
    return toErrorResponse(error, "Restyle");
  }
}
