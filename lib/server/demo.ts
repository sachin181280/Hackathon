import "server-only";
import { findTheme, THEMES } from "@/lib/themes";
import type { RestyleResponse } from "@/lib/types";

export function demoRestyle(theme: string, preferences: string): RestyleResponse {
  const selected = findTheme(theme) ?? THEMES[0];
  return {
    demo: true,
    generatedImageUrl: selected.demoImageUrl,
    extractedAnchors: {
      roomType: "Living room (mock)",
      windows: "One large window on the left wall",
      doors: "None visible",
      ceiling: "Flat, painted white",
      floorLayout: "Rectangular, open centre",
      furniture: ["Sofa against the back wall", "Coffee table in the foreground"],
    },
    synthesizedPrompt: [
      `Photorealistic ${selected.name} interior`,
      selected.direction,
      preferences,
      "same layout and camera angle",
    ]
      .filter(Boolean)
      .join(", "),
  };
}
