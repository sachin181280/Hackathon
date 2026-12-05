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
  /** Earlier uploads, so their versions can be reopened. */
  uploads: { key: string; imageUrl: string; versions: number }[];
  activeKey: string | null;
  onUpload: (key: string) => void;
}

export function Uploader({
  selectedUrl,
  uploading,
  disabled,
  onFile,
  onSample,
  uploads,
  activeKey,
  onUpload,
}: UploaderProps) {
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
          {uploading ? "Uploading…" : "Upload Your Room"}
        </span>
        <span className="text-xs text-muted-foreground">Drop or browse: JPEG, PNG or WebP, up to 15 MB</span>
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

      {uploads.length > 0 && (
        <div>
          <p className="mb-2 text-xs text-muted-foreground">Your uploads</p>
          <div className="flex gap-2 overflow-x-auto p-1">
            {uploads.map((upload, i) => (
              <button
                key={upload.key}
                type="button"
                aria-label={`Your upload ${i + 1}, ${upload.versions} versions`}
                aria-pressed={upload.key === activeKey}
                disabled={disabled}
                onClick={() => onUpload(upload.key)}
                className={cn(
                  "size-14 shrink-0 rounded-md border bg-cover bg-center outline-none focus-visible:ring-3 focus-visible:ring-ring disabled:opacity-50",
                  upload.key === activeKey && "ring-2 ring-foreground",
                )}
                style={{ backgroundImage: `url("${upload.imageUrl}")` }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
