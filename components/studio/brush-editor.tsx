/* eslint-disable @next/next/no-img-element -- data URLs and remote renders */
"use client";

import { useRef, useState } from "react";
import { Eraser, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { DEFAULT_BRUSH_COLOR } from "@/lib/swatches";
import { BrushCanvas, type BrushExport, type BrushHandle } from "./brush-canvas";
import { EditBar } from "./edit-bar";
import { ImageFrame } from "./image-frame";

interface BrushEditorProps {
  /** Strokes belong to one design and are discarded when it changes. */
  designId: string;
  imageUrl: string;
  busy: boolean;
  isCustomizing: boolean;
  onApply: (instruction: string, brush: BrushExport | null) => void;
  onExit: () => void;
  onError: (message: string) => void;
}

export function BrushEditor({
  designId,
  imageUrl,
  busy,
  isCustomizing,
  onApply,
  onExit,
  onError,
}: BrushEditorProps) {
  const [brushSize, setBrushSize] = useState(36);
  const [color, setColor] = useState(DEFAULT_BRUSH_COLOR);
  const [paintedId, setPaintedId] = useState<string | null>(null);
  const [measured, setMeasured] = useState<{ id: string; width: number; height: number } | null>(
    null,
  );
  const painted = paintedId === designId;
  const size = measured?.id === designId ? measured : null;
  const imageRef = useRef<HTMLImageElement>(null);
  const brushRef = useRef<BrushHandle>(null);

  function measure(image: HTMLImageElement | null) {
    if (!image?.complete || !image.naturalWidth) return;
    const { naturalWidth: width, naturalHeight: height } = image;
    setMeasured((m) =>
      m?.id === designId && m.width === width && m.height === height
        ? m
        : { id: designId, width, height },
    );
  }

  function apply(instruction: string) {
    if (!instruction) return onError("Describe the change or pick a swatch, then apply.");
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

      <ImageFrame ratio={measured ? measured.width / measured.height : 3 / 2}>
        <img
          key={`image-${designId}`}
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
          onError={() => onError("The image for this version could not be loaded.")}
        />
        {size && (
          <BrushCanvas
            key={`strokes-${designId}`}
            ref={brushRef}
            color={color}
            width={size.width}
            height={size.height}
            brushSize={brushSize}
            disabled={busy}
            onPaintedChange={(value) => setPaintedId(value ? designId : null)}
          />
        )}
        {isCustomizing && (
          <div
            role="status"
            className="absolute inset-0 flex items-center justify-center bg-background/60"
          >
            <p className="flex items-center gap-2 rounded-full bg-background px-4 py-2 text-sm font-medium shadow">
              <Loader2 className="size-4 animate-spin" />
              Applying Edit...
            </p>
          </div>
        )}
      </ImageFrame>

      <EditBar
        painted={painted}
        busy={busy}
        isCustomizing={isCustomizing}
        onColorPick={setColor}
        onApply={apply}
      />
    </div>
  );
}
