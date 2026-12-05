export const SWATCHES = [
  { name: "Tan Cognac Leather", hex: "#9A5B32" },
  { name: "Cream Bouclé", hex: "#EAE3D5" },
  { name: "Sage Green", hex: "#7A8B74" },
  { name: "Terracotta", hex: "#B85A3A" },
  { name: "Deep Navy Velvet", hex: "#22334B" },
  { name: "Charcoal Slate", hex: "#3A3D40" },
  { name: "Warm Oak Wood", hex: "#B6895B" },
];

export const DEFAULT_BRUSH_COLOR = SWATCHES[0].hex;

export const customMaterial = (hex: string) => `custom color ${hex.toUpperCase()}`;

const KNOWN = new RegExp(
  `custom color #[0-9a-f]{6}|${SWATCHES.map((s) => s.name).join("|")}`,
  "i",
);
const VERB = /^(change|make|swap|switch|turn|replace|recolou?r|repaint|paint|update|add|put|place|remove)\b/i;
/** "<verb> … to X" / "replace … with X": everything after the preposition is the material. */
const TARGET =
  /^((?:(?:change|swap|switch|turn|recolou?r|repaint|paint|update|make)\b(?:.*\s)?(?:to|into)|replace\b.*\swith)\s+).+$/i;

/** Puts `material` into the instruction, keeping any item the user already named. */
export function applySwatch(instruction: string, material: string): string {
  const text = instruction.trim().replace(/[.!]+$/, "");
  const fallback = `Change the highlighted item to ${material}`;
  if (!text || text.replace(KNOWN, "") === "") return fallback;

  if (TARGET.test(text)) return text.replace(TARGET, `$1${material}`);
  // A bare item name such as "the orange chairs".
  if (!VERB.test(text)) return `Change the ${text.replace(/^the\s+/i, "")} to ${material}`;
  if (KNOWN.test(text)) return text.replace(KNOWN, material);
  return `${text} in ${material}`;
}
