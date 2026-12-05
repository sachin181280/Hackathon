/** Deterministic prompts used when Gemini is unavailable, so FLUX can still run. */
import "server-only";
import { NO_BLEED, onlyThisItem } from "@/lib/spatial";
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

/** FLUX takes no mask, so the brushed position is described in words. */
export function fallbackEditPrompt(instruction: string, spatialHint?: string) {
  let change = instruction.replace(/[.!\s]+$/, "");
  if (spatialHint) {
    change = change.replace(/the highlighted item/i, `the single item located ${spatialHint}`);
  }
  const anchor = spatialHint ? ` ${onlyThisItem(spatialHint)} ${NO_BLEED}` : "";
  return `In this exact room photograph, ${change}.${anchor} Keep all other furniture, walls, windows, floor, lighting, and camera perspective completely unchanged.`;
}
