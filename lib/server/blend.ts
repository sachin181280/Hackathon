/** Limits an edit to its target: original pixels everywhere else. */
import "server-only";
import sharp from "sharp";

/** [ymin, xmin, ymax, xmax] on a 0-1000 scale, as Gemini reports boxes. */
export type TargetBox = [number, number, number, number];

export function parseBox(value: unknown): TargetBox | undefined {
  if (!Array.isArray(value) || value.length !== 4) return undefined;
  if (!value.every((n) => typeof n === "number" && n >= 0 && n <= 1000)) return undefined;
  const [top, left, bottom, right] = value as TargetBox;
  return bottom > top && right > left ? [top, left, bottom, right] : undefined;
}

/** Margin around the box, and the width of the soft edge, as fractions of the image. */
const PADDING = 0.015;
const FEATHER = 0.008;

/**
 * Returns `edited` inside the box and `original` outside it. Falls back to the whole
 * edit when the box misses the brushed area or covers nearly everything.
 */
export async function keepOutsideTarget(
  original: Uint8Array,
  edited: Buffer,
  [top, left, bottom, right]: TargetBox,
  mask: Uint8Array,
): Promise<Buffer> {
  const { width = 0, height = 0 } = await sharp(edited).metadata();
  if (((bottom - top) * (right - left)) / 1_000_000 > 0.85) return edited;

  // Trust the box only if most of the brush stroke lies inside it.
  const brushed = await sharp(mask)
    .resize(width, height, { fit: "fill" })
    .extractChannel(0)
    .raw()
    .toBuffer();
  let total = 0;
  let inside = 0;
  for (let i = 0; i < brushed.length; i++) {
    if (brushed[i] < 128) continue;
    total++;
    const x = ((i % width) / width) * 1000;
    const y = (Math.floor(i / width) / height) * 1000;
    if (x >= left && x <= right && y >= top && y <= bottom) inside++;
  }
  if (!total || inside / total < 0.5) {
    console.warn("[customize] Target box does not match the brush; keeping the full edit.");
    return edited;
  }

  const pad = PADDING * 1000;
  const rect = {
    x: (Math.max(0, left - pad) / 1000) * width,
    y: (Math.max(0, top - pad) / 1000) * height,
    w: ((Math.min(1000, right + pad) - Math.max(0, left - pad)) / 1000) * width,
    h: ((Math.min(1000, bottom + pad) - Math.max(0, top - pad)) / 1000) * height,
  };
  const alpha = await sharp(
    Buffer.from(
      `<svg width="${width}" height="${height}"><rect width="100%" height="100%" fill="#000"/><rect x="${rect.x}" y="${rect.y}" width="${rect.w}" height="${rect.h}" fill="#fff"/></svg>`,
    ),
  )
    .blur(Math.max(1, FEATHER * width))
    .extractChannel(0)
    .raw()
    .toBuffer();

  // Two pipelines: in one, sharp would run removeAlpha after joinChannel and drop the mask.
  const opaque = await sharp(edited).removeAlpha().png().toBuffer();
  const patch = await sharp(opaque)
    .joinChannel(alpha, { raw: { width, height, channels: 1 } })
    .png()
    .toBuffer();

  return sharp(original)
    .rotate()
    .resize(width, height, { fit: "fill" })
    .flatten({ background: "#fff" })
    .composite([{ input: patch }])
    .png()
    .toBuffer();
}
