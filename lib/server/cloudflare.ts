import "server-only";
import { HttpError } from "./errors";

const IMG2IMG_MODEL = "@cf/runwayml/stable-diffusion-v1-5-img2img";
const NEGATIVE_PROMPT = "blurry, distorted, warped walls, extra windows, text, watermark, low quality";

/** SD needs multiples of 8; 256-768 keeps SD 1.5 coherent. */
const snap = (n: number) => Math.min(768, Math.max(256, Math.round(n / 8) * 8));

interface Img2ImgInput {
  prompt: string;
  image: Uint8Array;
  width?: number;
  height?: number;
}

export async function restyleImage({ prompt, image, width, height }: Img2ImgInput) {
  const url = `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/${IMG2IMG_MODEL}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      negative_prompt: NEGATIVE_PROMPT,
      image: Array.from(image),
      strength: 0.6,
      guidance: 7.5,
      ...(width && height ? { width: snap(width), height: snap(height) } : {}),
    }),
    signal: AbortSignal.timeout(60_000),
  });

  if (!res.ok) {
    console.error("Cloudflare AI error:", res.status, await res.text());
    throw new HttpError(502, `Cloudflare image generation failed (${res.status}).`);
  }
  if (!res.headers.get("content-type")?.startsWith("image/")) {
    console.error("Cloudflare AI unexpected response:", (await res.text()).slice(0, 500));
    throw new HttpError(502, "Cloudflare returned no image.");
  }
  return new Uint8Array(await res.arrayBuffer());
}
