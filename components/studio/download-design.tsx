/* eslint-disable @next/next/no-img-element -- data URLs and remote renders */
"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Design } from "@/lib/history";
import { downloadImage } from "@/lib/image";
import { THEME_SIGNATURES, themeIdOf } from "@/lib/theme-previews";

export function DownloadDesign({ design, disabled }: { design: Design; disabled: boolean }) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Renders are stored as PNG; sample and fallback images are JPEG.
  const format = /^data:image\/png|\.png(\?|$)/i.test(design.imageUrl) ? "PNG" : "JPG";

  async function download() {
    setDownloading(true);
    setError(null);
    try {
      await downloadImage(design.imageUrl, `roomcraft-${design.label}`);
    } catch (e) {
      console.warn(e);
      setError("Could not download the image. Check your connection and try again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="flex justify-end">
      <Dialog onOpenChange={() => setError(null)}>
        <DialogTrigger asChild>
          <Button variant="outline" disabled={disabled}>
            <Download />
            Download Image
          </Button>
        </DialogTrigger>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{design.label}</DialogTitle>
            <DialogDescription>{THEME_SIGNATURES[themeIdOf(design.theme ?? "")]}</DialogDescription>
          </DialogHeader>
          <img
            src={design.imageUrl}
            crossOrigin="anonymous"
            alt={design.label}
            className="max-h-[60dvh] w-full rounded-lg object-contain"
          />
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button size="lg" disabled={downloading} onClick={download}>
            {downloading ? <Loader2 className="animate-spin" /> : <Download />}
            Download {format}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
