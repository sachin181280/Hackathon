"use client";

import { useState } from "react";
import { ImageUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SAMPLE_ROOMS, type SampleRoom } from "@/lib/samples";
import { cn } from "@/lib/utils";

interface UploaderProps {
  selectedUrl?: string;
  uploading: boolean;
  disabled: boolean;
  onFile: (file: File) => void;
  onSample: (sample: SampleRoom) => void;
}

export function Uploader({ selectedUrl, uploading, disabled, onFile, onSample }: UploaderProps) {
  const [dragging, setDragging] = useState(false);

  return (
    <div className="space-y-3">
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files[0];
          if (file && !disabled) onFile(file);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed bg-muted/40 px-4 py-6 text-center transition-colors focus-within:ring-3 focus-within:ring-ring/50 hover:bg-muted",
          dragging && "border-foreground bg-muted",
          disabled && "pointer-events-none opacity-50",
        )}
      >
        {uploading ? (
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        ) : (
          <ImageUp className="size-5 text-muted-foreground" />
        )}
        <span className="text-sm font-medium">
          {uploading ? "Uploading…" : "Drop a room photo or browse"}
        </span>
        <span className="text-xs text-muted-foreground">JPEG, PNG or WebP, up to 15 MB</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={disabled}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFile(file);
            e.target.value = ""; // allow re-selecting the same file
          }}
        />
      </label>

      <div>
        <p className="mb-2 text-xs text-muted-foreground">Try Sample Room</p>
        <div className="grid grid-cols-3 gap-2">
          {SAMPLE_ROOMS.map((sample) => (
            <Button
              key={sample.label}
              variant={selectedUrl === sample.url ? "default" : "outline"}
              size="sm"
              disabled={disabled}
              onClick={() => onSample(sample)}
            >
              {sample.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
