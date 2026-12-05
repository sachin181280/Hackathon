/* eslint-disable @next/next/no-img-element -- data URLs and remote renders */
"use client";

import { useRef, useState } from "react";
import { Eraser, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { BrushCanvas, type BrushExport, type BrushHandle } from "./brush-canvas";
import { EditBar } from "./edit-bar";
import { ImageFrame } from "./image-frame";

interface BrushEditorProps {
  imageUrl: string;
  busy: boolean;
  onApply: (instruction: string, brush: BrushExport | null) => void;
  onExit: () => void;
  onError: (message: string) => void;
}

export function BrushEditor({ imageUrl, busy, onApply, onExit, onError }: BrushEditorProps) {
  const [brushSize, setBrushSize] = useState(36);
  const [painted, setPainted] = useState(false);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const brushRef = useRef<BrushHandle>(null);

  function measure(image: HTMLImageElement | null) {
    if (!image?.complete || !image.naturalWidth) return;
    const { naturalWidth: width, naturalHeight: height } = image;
    setSize((s) => (s?.width === width && s.height === height ? s : { width, height }));
  }

  function apply(instruction: string) {
    let brush: BrushExport | null = null;
    if (painted) {
      try {
        brush = brushRef.current!.exportImages(imageRef.current!);
      } catch (e) {
        console.warn(e);
        return onError("Could not read the brushed area from this image.");
      }
    }
    onApply(instruction, brush);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-muted-foreground">Brush size</span>
        <Slider
          aria-label="Brush size"
          className="w-40"
          min={8}
          max={96}
          value={[brushSize]}
          onValueChange={([value]) => setBrushSize(value)}
        />
        <Button
          variant="outline"
          size="sm"
          disabled={!painted || busy}
          onClick={() => brushRef.current?.clear()}
        >
          <Eraser />
          Clear Mask
        </Button>
        <Button variant="ghost" size="sm" disabled={busy} onClick={onExit}>
          <X />
          Exit Brush Mode
        </Button>
      </div>

      <ImageFrame ratio={size ? size.width / size.height : 3 / 2}>
        <img
          // The ref also covers images that finished loading before onLoad was attached.
          ref={(image) => {
            imageRef.current = image;
            measure(image);
          }}
          src={imageUrl}
          crossOrigin="anonymous"
          alt="Room being edited"
          draggable={false}
          className="size-full object-cover"
          onLoad={(e) => measure(e.currentTarget)}
        />
        {size && (
          <BrushCanvas
            ref={brushRef}
            width={size.width}
            height={size.height}
            brushSize={brushSize}
            disabled={busy}
            onPaintedChange={setPainted}
          />
        )}
      </ImageFrame>

      <EditBar painted={painted} busy={busy} onApply={apply} />
    </div>
  );
}
