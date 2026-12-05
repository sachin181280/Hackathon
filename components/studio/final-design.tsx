/* eslint-disable @next/next/no-img-element -- data URLs and remote renders */
"use client";

import { useState } from "react";
import { Check, Download, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Design } from "@/lib/history";
import { downloadImage } from "@/lib/image";

interface FinalDesignProps {
  design: Design;
  disabled: boolean;
  onSelect: () => void;
}

export function FinalDesign({ design, disabled, onSelect }: FinalDesignProps) {
  const [open, setOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      <Button
        disabled={disabled}
        onClick={() => {
          onSelect();
          setError(null);
          setOpen(true);
        }}
      >
        <Check />
        {design.isFinalPick ? "View Final Design" : "Select Final Design"}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Your final design <Badge>Final Pick</Badge>
            </DialogTitle>
            <DialogDescription>
              {design.label}
              {design.theme && ` · ${design.theme}`}
              {design.demo && " · Demo image, not generated from your photo"}
            </DialogDescription>
          </DialogHeader>
          <img
            src={design.imageUrl}
            crossOrigin="anonymous"
            alt={`Final design, ${design.label}`}
            className="max-h-[55dvh] w-full rounded-lg object-contain"
          />
          {design.prompt && (
            <p className="text-xs leading-relaxed text-muted-foreground">{design.prompt}</p>
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button size="lg" disabled={downloading} onClick={download}>
            {downloading ? <Loader2 className="animate-spin" /> : <Download />}
            Download Image
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
