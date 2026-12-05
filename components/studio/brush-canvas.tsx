"use client";

import { useImperativeHandle, useRef } from "react";

export interface BrushExport {
  maskBase64: string;
  compositeHighlightBase64: string;
}

export interface BrushHandle {
  clear: () => void;
  /** `image` must be loaded with crossOrigin="anonymous". */
  exportImages: (image: HTMLImageElement) => BrushExport;
}

const COLOR = "#ff6b4a";
const OPACITY = 0.55;

interface BrushCanvasProps {
  /** Natural size of the photo underneath; strokes are stored in these pixels. */
  width: number;
  height: number;
  /** Brush diameter in on-screen pixels. */
  brushSize: number;
  disabled: boolean;
  onPaintedChange: (painted: boolean) => void;
  ref: React.Ref<BrushHandle>;
}

export function BrushCanvas({
  width,
  height,
  brushSize,
  disabled,
  onPaintedChange,
  ref,
}: BrushCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);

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
      c.globalAlpha = OPACITY;
      c.drawImage(strokes, 0, 0);

      return {
        maskBase64: mask.toDataURL("image/png"),
        compositeHighlightBase64: composite.toDataURL("image/jpeg", 0.9),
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
    ctx.strokeStyle = COLOR;
    ctx.lineWidth = brushSize * scale;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(point.x, point.y);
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
