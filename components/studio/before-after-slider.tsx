/* eslint-disable @next/next/no-img-element -- data URLs and remote renders */
"use client";

import { useState } from "react";
import { MoveHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface BeforeAfterSliderProps {
  beforeUrl: string;
  afterUrl: string;
}

const clamp = (n: number) => Math.min(100, Math.max(0, n));

export function BeforeAfterSlider({ beforeUrl, afterUrl }: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(50);

  function moveTo(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    setPosition(clamp(((e.clientX - rect.left) / rect.width) * 100));
  }

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Before and after comparison"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(position)}
      className="absolute inset-0 cursor-ew-resize touch-none outline-none select-none focus-visible:ring-3 focus-visible:ring-ring"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        moveTo(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) moveTo(e);
      }}
      onKeyDown={(e) => {
        const step = { ArrowLeft: -5, ArrowRight: 5, Home: -100, End: 100 }[e.key];
        if (step === undefined) return;
        e.preventDefault();
        setPosition((p) => clamp(p + step));
      }}
    >
      <img src={afterUrl} crossOrigin="anonymous" alt="Restyled room" draggable={false} className="absolute inset-0 size-full object-cover" />
      <img
        src={beforeUrl}
        crossOrigin="anonymous"
        alt="Original room"
        draggable={false}
        className="absolute inset-0 size-full object-cover"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      />
      <Badge className="absolute top-3 left-3">Before</Badge>
      <Badge className="absolute top-3 right-3">After</Badge>
      <div className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow" style={{ left: `${position}%` }}>
        <span className="absolute top-1/2 left-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-stone-800 shadow-md">
          <MoveHorizontal className="size-4" />
        </span>
      </div>
    </div>
  );
}
