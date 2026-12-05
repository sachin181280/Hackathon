"use client";

import { useEffect, useImperativeHandle, useRef } from "react";
import { spatialLabel } from "@/lib/spatial";

export interface BrushExport {
  maskBase64: string;
  compositeHighlightBase64: string;
  /** e.g. "on the left in the foreground" */
  spatialHint?: string;
}

export interface BrushHandle {
  clear: () => void;
  /** `image` must be loaded with crossOrigin="anonymous". */
  exportImages: (image: HTMLImageElement) => BrushExport;
}

/** The image sent to Gemini always uses this, whatever colour is shown on screen. */
const MARKER_COLOR = "#ff6b4a";
const OPACITY = 0.55;

/** Recolours every painted pixel, preserving alpha. */
function tint(canvas: HTMLCanvasElement, color: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.save();
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();
}

/** Describes the bounding box of all painted pixels. */
function paintedArea(canvas: HTMLCanvasElement): string | undefined {
  const { width, height } = canvas;
  const { data } = canvas.getContext("2d")!.getImageData(0, 0, width, height);
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] === 0) continue; // alpha
    const x = ((i - 3) / 4) % width;
    const y = Math.floor((i - 3) / 4 / width);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  if (maxX < 0) return undefined;
  return spatialLabel({
    minX: minX / width,
    minY: minY / height,
    maxX: maxX / width,
    maxY: maxY / height,
  });
}

interface BrushCanvasProps {
  /** Natural size of the photo underneath; strokes are stored in these pixels. */
  width: number;
  height: number;
  /** Brush diameter in on-screen pixels. */
  brushSize: number;
  /** On-screen stroke colour. */
  color: string;
  disabled: boolean;
  onPaintedChange: (painted: boolean) => void;
  ref: React.Ref<BrushHandle>;
}

export function BrushCanvas({
  width,
  height,
  brushSize,
  color,
  disabled,
  onPaintedChange,
  ref,
}: BrushCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);

  // Repaint existing strokes when another swatch is picked; their shape is unchanged.
  useEffect(() => {
    if (canvasRef.current) tint(canvasRef.current, color);
  }, [color]);

  useImperativeHandle(ref, () => ({
    clear() {
      const canvas = canvasRef.current;
      canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
      onPaintedChange(false);
    },
    exportImages(image) {
      const strokes = canvasRef.current!;
      const layer = () => {
        const canvas = document.createElement("canvas");
        canvas.width = strokes.width;
        canvas.height = strokes.height;
        return [canvas, canvas.getContext("2d")!] as const;
      };

      // Mask: recolour the strokes white, then put black behind them.
      const [mask, m] = layer();
      m.drawImage(strokes, 0, 0);
      m.globalCompositeOperation = "source-in";
      m.fillStyle = "#fff";
      m.fillRect(0, 0, mask.width, mask.height);
      m.globalCompositeOperation = "destination-over";
      m.fillStyle = "#000";
      m.fillRect(0, 0, mask.width, mask.height);

      const [composite, c] = layer();
      c.drawImage(image, 0, 0, composite.width, composite.height);
      const [marker, k] = layer();
      k.drawImage(strokes, 0, 0);
      tint(marker, MARKER_COLOR);
      c.globalAlpha = OPACITY;
      c.drawImage(marker, 0, 0);

      return {
        maskBase64: mask.toDataURL("image/png"),
        compositeHighlightBase64: composite.toDataURL("image/jpeg", 0.9),
        spatialHint: paintedArea(strokes),
      };
    },
  }));

  function paint(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = e.currentTarget;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const scale = canvas.width / rect.width;
    const point = {
      x: (e.clientX - rect.left) * scale,
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
    const from = last.current ?? point;
    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize * scale;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    // Canvas skips zero-length lines, so nudge a single tap to leave a dot.
    ctx.lineTo(point.x + 0.01, point.y);
    ctx.stroke();
    last.current = point;
  }

  const stop = () => {
    last.current = null;
  };

  return (
    // Opaque strokes with element-level opacity, so overlaps do not darken.
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      aria-label="Paint over the item you want to change"
      className="absolute inset-0 size-full cursor-crosshair touch-none"
      style={{ opacity: OPACITY }}
      onPointerDown={(e) => {
        if (disabled || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        last.current = null;
        paint(e);
        onPaintedChange(true);
      }}
      onPointerMove={(e) => {
        if (!disabled && last.current) paint(e);
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
    />
  );
}
