/* eslint-disable @next/next/no-img-element -- data URLs and remote renders */
import type { Design } from "@/lib/history";
import { cn } from "@/lib/utils";

interface FilmstripProps {
  entries: Design[];
  activeId?: string;
  disabled: boolean;
  onSelect: (id: string) => void;
}

export function Filmstrip({ entries, activeId, disabled, onSelect }: FilmstripProps) {
  return (
    <nav aria-label="Design history" className="flex gap-2 overflow-x-auto p-1">
      {entries.map((entry) => (
        <button
          key={entry.id}
          type="button"
          aria-current={entry.id === activeId}
          disabled={disabled}
          onClick={() => onSelect(entry.id)}
          className="w-28 shrink-0 rounded-lg text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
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
      ))}
    </nav>
  );
}
