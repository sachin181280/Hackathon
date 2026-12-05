/* eslint-disable @next/next/no-img-element -- static remote previews */
"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import type { SampleRoom } from "@/lib/samples";
import { previewUrl, THEME_ROOM_PREVIEWS, themeIdOf } from "@/lib/theme-previews";
import { findTheme } from "@/lib/themes";

interface ThemePreviewProps {
  room: SampleRoom;
  theme: string;
}

export function ThemePreview({ room, theme }: ThemePreviewProps) {
  const [failed, setFailed] = useState<string | null>(null);
  const url = previewUrl(THEME_ROOM_PREVIEWS[room.id][themeIdOf(theme)], 1536, 1024);
  const unavailable = failed === url;

  // Warm the cache so switching themes is instant.
  useEffect(() => {
    for (const photoId of Object.values(THEME_ROOM_PREVIEWS[room.id])) {
      new Image().src = previewUrl(photoId, 1536, 1024);
    }
  }, [room.id]);

  return (
    <>
      <img
        key={url}
        // An error can fire before React attaches onError, so check on mount too.
        ref={(image) => {
          if (image?.complete && !image.naturalWidth) setFailed(url);
        }}
        src={unavailable ? room.url : url}
        alt={unavailable ? room.label : `${theme} style example for a ${room.label.toLowerCase()}`}
        className="size-full object-cover"
        onError={() => setFailed(url)}
      />
      <Badge className="absolute top-3 left-1/2 h-auto w-max max-w-[92%] -translate-x-1/2 bg-background/90 py-1 text-center whitespace-normal text-foreground shadow">
        {unavailable
          ? "Style preview unavailable · showing your sample room"
          : `Theme Style Preview · Click 'Generate ${findTheme(theme)?.shortName ?? "Room"} Design' to transform`}
      </Badge>
      {!unavailable && (
        // What Generate will actually transform.
        <figure className="absolute bottom-3 left-3 w-1/4 max-w-44 overflow-hidden rounded-lg border-2 border-white bg-white shadow-md">
          <img src={room.url} alt={`Your ${room.label} photo`} className="aspect-3/2 w-full object-cover" />
          <figcaption className="px-1.5 py-0.5 text-center text-[11px] text-stone-700">
            Your room
          </figcaption>
        </figure>
      )}
    </>
  );
}
