import { NextResponse, type NextRequest } from "next/server";
import { fail, isDemo, readJson, toErrorResponse } from "@/lib/server/api";
import { editImage } from "@/lib/server/cloudflare";
import { planEdit } from "@/lib/server/gemini";
import { loadDataUrlImage, loadInputImage } from "@/lib/server/input-image";
import { uploadToRooms } from "@/lib/supabase";
import type { CustomizeRequest, CustomizeResponse } from "@/lib/types";

export const maxDuration = 300;

export async function POST(request: NextRequest) {
  const body = await readJson<CustomizeRequest>(request);
  if (!body) return fail(400, "Request body must be JSON.");

  const { currentImageUrl } = body;
  const instruction =
    typeof body.instruction === "string" ? body.instruction.trim().slice(0, 300) : "";
  if (typeof currentImageUrl !== "string" || !currentImageUrl) {
    return fail(400, "currentImageUrl is required.");
  }
  if (!instruction) return fail(400, "instruction is required.");

  if (isDemo(request)) {
    // No model available, so the picture is returned untouched and labelled as such.
    return NextResponse.json<CustomizeResponse>({
      editedImageUrl: currentImageUrl,
      appliedPrompt: `${instruction}; keep everything else unchanged`,
      demo: true,
    });
  }

  try {
    const image = await loadInputImage(currentImageUrl);
    const composite = await loadDataUrlImage(body.compositeHighlightBase64);
    const mask = composite ? undefined : await loadDataUrlImage(body.maskBase64);
    const highlight = composite
      ? { image: composite, kind: "composite" as const }
      : mask && { image: mask, kind: "mask" as const };

    const appliedPrompt = await planEdit({ image, instruction, highlight });
    const png = await editImage(appliedPrompt, image);
    const editedImageUrl = await uploadToRooms(`edited/${Date.now()}.png`, png, "image/png");
    return NextResponse.json<CustomizeResponse>({ editedImageUrl, appliedPrompt, demo: false });
  } catch (error) {
    return toErrorResponse(error, "Edit");
  }
}
