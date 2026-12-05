/** Words for where a brushed area sits, shared by the brush canvas and the API. */
const HINT = /^(on the left|in the center|on the right)( in the (foreground|background))?$/;

/** Bounding box in 0..1 image coordinates. */
export interface Box {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export function spatialLabel({ minX, minY, maxX, maxY }: Box): string {
  const x = (minX + maxX) / 2;
  const y = (minY + maxY) / 2;
  const side = x < 0.38 ? "on the left" : x > 0.62 ? "on the right" : "in the center";
  // Lower in a room photo generally means closer to the camera.
  const depth = y > 0.62 ? " in the foreground" : y < 0.38 ? " in the background" : "";
  return side + depth;
}

/** The hint goes into model prompts, so only the exact phrases above are accepted. */
export const parseSpatialHint = (value: unknown) =>
  typeof value === "string" && HINT.test(value) ? value : undefined;

export const NO_BLEED = "Do not recolor any other sofa, chair or similar item.";

export const onlyThisItem = (hint: string) =>
  `Modify ONLY the single highlighted item located ${hint} (if adding something new, place it there). Keep every other similar piece, such as other couches, chairs or pillows, completely unchanged.`;
