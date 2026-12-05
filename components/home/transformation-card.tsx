"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { focusRing } from "./ui";

export interface Transformation {
  image: string;
  title: string;
  note: string;
}

export function TransformationCard({ image, title, note }: Transformation) {
  const [side, setSide] = useState<"before" | "after">("after");

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-warm-line bg-white shadow-lg shadow-espresso/5">
      <div className="relative aspect-3/2 bg-sand">
        {(["before", "after"] as const).map((version) => (
          <Image
            key={version}
            src={`/home/${image}-${version}.jpg`}
            alt={`${title}, ${version}`}
            fill
            sizes="(min-width: 1024px) 370px, 100vw"
            aria-hidden={side !== version}
            className={cn("object-cover transition-opacity", side !== version && "opacity-0")}
          />
        ))}
        <div
          role="group"
          aria-label={`${title}: choose before or after`}
          className="absolute top-3 left-3 flex rounded-full bg-alabaster/95 p-1 text-xs font-semibold shadow"
        >
          {(["before", "after"] as const).map((version) => (
            <button
              key={version}
              type="button"
              aria-pressed={side === version}
              onClick={() => setSide(version)}
              className={cn(
                "rounded-full px-3 py-1 capitalize",
                focusRing,
                side === version ? "bg-espresso text-white" : "text-umber",
              )}
            >
              {version}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="mb-2 text-xs font-semibold tracking-widest text-sage uppercase">
          Illustrative Preview
        </p>
        <h3 className="font-editorial text-xl leading-snug">{title}</h3>
        <p className="mt-3 leading-relaxed">{note}</p>
        <Link
          href="/studio"
          className={cn("mt-auto self-start rounded pt-5 text-sm font-semibold text-clay-dark hover:underline", focusRing)}
        >
          Open in Studio →
        </Link>
      </div>
    </article>
  );
}
