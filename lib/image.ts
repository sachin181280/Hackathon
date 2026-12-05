/** Browser-only helpers. Stable Diffusion 1.5 works best with small inputs. */
const MAX_EDGE = 768;
export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

export interface PreparedImage {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
}

export async function prepareImage(file: File): Promise<PreparedImage> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported in this browser.");
  ctx.fillStyle = "#fff"; // JPEG has no alpha
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
  const blob = await (await fetch(dataUrl)).blob();
  return { blob, dataUrl, width, height };
}

/** Saves an image (remote or data URL) as a file. */
export async function downloadImage(url: string, name: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed (${res.status}).`);
  const blob = await res.blob();
  const extension = blob.type.split("/")[1]?.replace("jpeg", "jpg") || "png";
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${name.toLowerCase().replace(/\s+/g, "-")}.${extension}`;
  link.click();
  // Revoking immediately can cancel the download in some browsers.
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
