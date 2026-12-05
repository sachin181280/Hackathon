/* eslint-disable @next/next/no-img-element -- static remote previews */
import { Card } from "@/components/ui/card";
import {
  previewUrl,
  THEME_ROOM_PREVIEWS,
  THEME_SIGNATURES,
  themeIdOf,
  type RoomId,
} from "@/lib/theme-previews";

export function StyleReference({ theme, roomId }: { theme: string; roomId?: RoomId }) {
  const themeId = themeIdOf(theme);
  const url = previewUrl(THEME_ROOM_PREVIEWS[roomId ?? "living-room"][themeId], 240, 240);

  return (
    <Card aria-label="Selected Style Reference" role="group" className="mt-2 flex-row gap-3 p-2">
      <img
        key={url}
        src={url}
        alt={`${theme} example`}
        className="size-16 shrink-0 rounded-md bg-muted object-cover"
      />
      <div className="min-w-0">
        <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
          Selected Style Reference
        </p>
        <p className="mt-0.5 text-xs leading-snug">{THEME_SIGNATURES[themeId]}</p>
      </div>
    </Card>
  );
}
