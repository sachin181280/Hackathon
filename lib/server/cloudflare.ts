import "server-only";
import sharp from "sharp";
import { HttpError } from "./errors";
import type { InputImage } from "./input-image";
import { upstreamMessage } from "./upstream";

/** The 9B model is only tried if 4B fails. */
const MODELS = ["@cf/black-forest-labs/flux-2-klein-4b", "@cf/black-forest-labs/flux-2-klein-9b"];

/** Cloudflare requires FLUX.2 klein input images to be smaller than 512x512. */
const MAX_INPUT_EDGE = 511;
const MAX_OUTPUT_EDGE = 768;

/** Output size: long edge 768, source aspect ratio, multiples of 16, at least 256. */
function outputSize(width: number, height: number) {
  const scale = MAX_OUTPUT_EDGE / Math.max(width, height);
  const snap = (n: number) => Math.max(256, Math.round((n * scale) / 16) * 16);
  return { width: snap(width), height: snap(height) };
}

async function prepareSource({ bytes }: InputImage) {
  try {
    // rotate() applies EXIF orientation before measuring.
    const upright = await sharp(bytes).rotate().toBuffer({ resolveWithObject: true });
    const resized = await sharp(upright.data)
      .resize(MAX_INPUT_EDGE, MAX_INPUT_EDGE, { fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#fff" })
      .jpeg({ quality: 92 })
      .toBuffer();
    return {
      blob: new Blob([new Uint8Array(resized)], { type: "image/jpeg" }),
      size: outputSize(upright.info.width, upright.info.height),
    };
  } catch {
    throw new HttpError(400, "Could not decode the input image.");
  }
}

/** Accepts both the JSON `{ result: { image } }` shape and a raw binary image. */
async function readImage(res: Response): Promise<Buffer> {
  if (res.headers.get("content-type")?.startsWith("image/")) {
    return Buffer.from(await res.arrayBuffer());
  }
  const data = (await res.json()) as { result?: { image?: string }; image?: string };
  const base64 = data.result?.image ?? data.image;
  if (!base64) throw new Error("Response contained no image.");
  return Buffer.from(base64, "base64");
}

/** Edits `source` according to `prompt` and returns PNG bytes. */
export async function editImage(prompt: string, source: InputImage): Promise<Buffer> {
  const { blob, size } = await prepareSource(source);
  const failures: string[] = [];

  for (const model of MODELS) {
    // fetch sets the multipart boundary itself, so no Content-Type header here.
    const form = new FormData();
    form.append("prompt", prompt);
    form.append("input_image_0", blob, "source.jpg");
    form.append("width", String(size.width));
    form.append("height", String(size.height));

    try {
      const res = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/${model}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}` },
          body: form,
          signal: AbortSignal.timeout(60_000),
        },
      );
      if (!res.ok) {
        const detail = await res.text();
        console.error(`Cloudflare ${model} error:`, res.status, detail);
        failures.push(`${model.split("/").pop()}: ${res.status} ${upstreamMessage(detail)}`);
        if (res.status === 401 || res.status === 403) break; // bad credentials
        continue;
      }
      // Re-encode: the model may return JPEG, and storage expects PNG.
      return await sharp(await readImage(res)).png().toBuffer();
    } catch (error) {
      console.error(`Cloudflare ${model} failed:`, error);
      failures.push(`${model.split("/").pop()}: ${upstreamMessage(error)}`);
    }
  }
  throw new HttpError(502, `Cloudflare image generation failed. ${failures.join(" | ")}`);
}
