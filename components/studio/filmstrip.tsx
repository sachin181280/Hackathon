/* eslint-disable @next/next/no-img-element -- data URLs and remote renders */
import { useState } from "react";
import { Heart, Trash2 } from "lucide-react";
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
  const favorites = entries.filter((e) => e.isFavorite);
  // Removing the last favorite falls back to all versions.
  if (favoritesOnly && favorites.length === 0) setFavoritesOnly(false);
  const filtering = favoritesOnly && favorites.length > 0;
  const visible = filtering ? favorites : entries;

  function remove(entry: Design) {
    // There is no undo, so ask before losing a favorite.
    if (!entry.isFavorite || window.confirm(`Delete ${entry.label}? It is a favorite.`)) {
      onDelete(entry.id);
    }
  }

  const segments = [
    { label: `All Versions (${entries.length})`, value: false, disabled: false },
    { label: `Favorites (${favorites.length})`, value: true, disabled: favorites.length === 0 },
  ];

  return (
    <section className="space-y-1">
      <div
        role="group"
        aria-label="Filter versions"
        className="inline-flex rounded-lg border bg-muted p-0.5"
      >
        {segments.map((segment) => (
          <button
            key={String(segment.value)}
            type="button"
            aria-pressed={filtering === segment.value}
            disabled={segment.disabled}
            onClick={() => setFavoritesOnly(segment.value)}
            className={cn(
              "rounded-md px-3 py-1 text-xs font-medium text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring disabled:opacity-50",
              filtering === segment.value && "bg-background text-foreground shadow-sm",
            )}
          >
            {segment.label}
          </button>
        ))}
      </div>
      <nav aria-label="Design history" className="flex gap-2 overflow-x-auto p-1">
        {visible.map((entry) => (
          <div key={entry.id} className="relative w-32 shrink-0">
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
