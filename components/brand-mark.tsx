/* eslint-disable @next/next/no-img-element -- a tiny local SVG needs no optimizing */
import { cn } from "@/lib/utils";

/** The logo, drawn from app/icon.svg so the tab icon and headers cannot drift apart. */
export function BrandMark({ className }: { className?: string }) {
  return <img src="/icon.svg" alt="" width={32} height={32} className={cn("size-8 shrink-0", className)} />;
}
