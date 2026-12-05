/* eslint-disable @next/next/no-img-element -- data URLs and remote renders */
import { useState } from "react";
import { Heart, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Design } from "@/lib/history";
import { cn } from "@/lib/utils";

interface FilmstripProps {
  entries: Design[];
  activeId?: string;
  disabled: boolean;
  onSelect: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
}

const corner =
  "absolute top-1 flex size-6 items-center justify-center rounded-full bg-white/85 text-stone-700 shadow-sm outline-none hover:bg-white focus-visible:ring-3 focus-visible:ring-ring disabled:opacity-50";

export function Filmstrip({
  entries,
  activeId,
  disabled,
  onSelect,
  onToggleFavorite,
  onDelete,
}: FilmstripProps) {
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const hasFavorite = entries.some((e) => e.isFavorite);
  // Removing the last favorite switches the filter off, so it cannot come back unasked.
  if (favoritesOnly && !hasFavorite) setFavoritesOnly(false);
  const filtering = favoritesOnly && hasFavorite;
  const visible = filtering ? entries.filter((e) => e.isFavorite) : entries;

  function remove(entry: Design) {
    // There is no undo, so ask before losing a version the user chose to keep.
    const kept = entry.isFavorite || entry.isFinalPick;
    if (!kept || window.confirm(`Delete ${entry.label}? You marked it to keep.`)) {
      onDelete(entry.id);
    }
  }

  return (
    <section className="space-y-1">
      <div className="flex items-center gap-3">
        <h2 className="text-xs font-medium text-muted-foreground">Versions</h2>
        {hasFavorite && (
          <button
            type="button"
            aria-pressed={filtering}
            onClick={() => setFavoritesOnly(!filtering)}
            className={cn(
              "rounded-full border px-2.5 py-0.5 text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring",
              filtering ? "border-rose-500 bg-rose-50 text-rose-700" : "bg-background",
            )}
          >
            Favorites Only
          </button>
        )}
      </div>
      <nav aria-label="Design history" className="flex gap-2 overflow-x-auto p-1">
        {visible.map((entry) => (
          <div key={entry.id} className="relative w-28 shrink-0">
            <button
              type="button"
              aria-current={entry.id === activeId}
              disabled={disabled}
              onClick={() => onSelect(entry.id)}
              className="w-full rounded-lg text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
            >
              <img
                src={entry.imageUrl}
                crossOrigin="anonymous"
                alt=""
                className={cn(
                  "aspect-3/2 w-full rounded-lg border object-cover",
                  entry.id === activeId && "ring-2 ring-foreground",
                )}
              />
              <span className="mt-1 block text-xs text-muted-foreground">{entry.label}</span>
              {entry.isFinalPick && <Badge className="mt-0.5">Final Pick</Badge>}
            </button>
            {entry.kind !== "original" && (
              <button
                type="button"
                aria-label={`Delete ${entry.label}`}
                title="Delete"
                disabled={disabled}
                onClick={() => remove(entry)}
                className={cn(corner, "left-1")}
              >
                <Trash2 className="size-3.5" />
              </button>
            )}
            <button
              type="button"
              aria-label={`Favorite ${entry.label}`}
              aria-pressed={Boolean(entry.isFavorite)}
              title="Favorite"
              disabled={disabled}
              onClick={() => onToggleFavorite(entry.id)}
              className={cn(corner, "right-1", entry.isFavorite && "text-rose-600")}
            >
              <Heart className={cn("size-3.5", entry.isFavorite && "fill-current")} />
            </button>
          </div>
        ))}
      </nav>
    </section>
  );
}
