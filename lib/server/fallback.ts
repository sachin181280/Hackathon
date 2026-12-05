/** Deterministic prompts used when Gemini is unavailable, so FLUX can still run. */
import "server-only";
import sharp from "sharp";
import { findTheme } from "@/lib/themes";
import type { RoomAnchors } from "@/lib/types";

export function fallbackRestyle(theme: string, preferences: string) {
  const direction = findTheme(theme)?.direction;
  const unknown = "Not analyzed (Gemini unavailable)";
  const anchors: RoomAnchors = {
    roomType: unknown,
    windows: unknown,
    doors: unknown,
    ceiling: unknown,
    floorLayout: unknown,
    furniture: [unknown],
  };
  const prompt = [
    `Restyle this exact room photograph in a photorealistic ${theme} interior design style`,
    direction && `using ${direction}`,
    preferences && `with these preferences: ${preferences}`,
  ]
    .filter(Boolean)
    .join(", ")
    .concat(
      ". Keep the room layout, walls, windows, doors, ceiling, furniture placement and camera perspective unchanged.",
    );
  return { anchors, prompt };
}

/** Rough position of the brushed area in words, e.g. "lower left". FLUX takes no mask. */
async function describeArea(mask: Uint8Array): Promise<string | undefined> {
  const { data, info } = await sharp(mask)
    .greyscale()
    .resize(48, 48, { fit: "fill" })
    .raw()
    .toBuffer({ resolveWithObject: true });
  let x = 0;
  let y = 0;
  let count = 0;
  for (let i = 0; i < data.length; i += info.channels) {
    if (data[i] < 128) continue;
    const pixel = i / info.channels;
    x += (pixel % info.width) / info.width;
    y += Math.floor(pixel / info.width) / info.height;
    count++;
  }
  if (!count) return undefined;
  const column = ["left", "centre", "right"][Math.floor((x / count) * 3)];
  const row = ["upper", "middle", "lower"][Math.floor((y / count) * 3)];
  return row === "middle" && column === "centre" ? "centre" : `${row} ${column}`;
}

export async function fallbackEditPrompt(instruction: string, mask?: Uint8Array) {
  const area = mask && (await describeArea(mask).catch(() => undefined));
  let change = instruction.replace(/[.!\s]+$/, "");
  if (area) {
    const target = `the item in the ${area} of the photo`;
    change = /the highlighted item/i.test(change)
      ? change.replace(/the highlighted item/i, target)
      : `${change} (the target is in the ${area} of the photo)`;
  }
  return `In this exact room photograph, ${change}. Keep all other furniture, walls, windows, floor, lighting, and camera perspective completely unchanged.`;
}
