import "server-only";
import { HttpError } from "./errors";

const MAX_BYTES = 8 * 1024 * 1024;

export interface InputImage {
  bytes: Uint8Array;
  mimeType: "image/png" | "image/jpeg" | "image/webp";
}

/** The server only fetches from hosts the app itself uses (prevents SSRF). */
function assertAllowedUrl(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new HttpError(400, "imageUrl must be an https URL or a base64 data URL.");
  }
  const allowed = ["images.unsplash.com"];
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (supabaseUrl) allowed.push(new URL(supabaseUrl).hostname);
  if (url.protocol !== "https:" || !allowed.includes(url.hostname)) {
    throw new HttpError(400, "imageUrl host is not allowed.");
  }
  return url;
}

function sniffMimeType(b: Uint8Array): InputImage["mimeType"] {
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  const tag = (start: number) => String.fromCharCode(...b.slice(start, start + 4));
  if (tag(0) === "RIFF" && tag(8) === "WEBP") return "image/webp";
  throw new HttpError(400, "Unsupported image. Use JPEG, PNG or WebP.");
}

export async function loadInputImage(imageUrl: string): Promise<InputImage> {
  let bytes: Uint8Array;
  if (imageUrl.startsWith("data:") || !imageUrl.includes(":")) {
    const base64 = imageUrl.slice(imageUrl.indexOf(",") + 1);
    bytes = new Uint8Array(Buffer.from(base64, "base64"));
  } else {
    const res = await fetch(assertAllowedUrl(imageUrl), {
      redirect: "error",
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new HttpError(400, `Could not fetch the input image (${res.status}).`);
    bytes = new Uint8Array(await res.arrayBuffer());
  }
  if (bytes.length === 0) throw new HttpError(400, "The input image is empty.");
  if (bytes.length > MAX_BYTES) throw new HttpError(413, "The input image is larger than 8 MB.");
  return { bytes, mimeType: sniffMimeType(bytes) };
}

/** For the brush overlays, which are always inline data, never URLs. */
export function loadDataUrlImage(value: unknown): Promise<InputImage> | undefined {
  if (typeof value !== "string" || !value) return undefined;
  if (!value.startsWith("data:image/")) {
    throw new HttpError(400, "Brush images must be base64 data URLs.");
  }
  return loadInputImage(value);
}
