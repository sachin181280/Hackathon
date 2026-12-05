import { Card } from "@/components/ui/card";
import { previewUrl, THEME_ROOM_PREVIEWS, type ThemeId } from "@/lib/theme-previews";
import { THEMES } from "@/lib/themes";
import { cn } from "@/lib/utils";

interface ThemePickerProps {
  value: string;
  disabled: boolean;
  onChange: (theme: string) => void;
}

export function ThemePicker({ value, disabled, onChange }: ThemePickerProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {THEMES.map((theme) => (
        <button
          key={theme.id}
          type="button"
          aria-pressed={value === theme.name}
          disabled={disabled}
          onClick={() => onChange(theme.name)}
          className="rounded-xl text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
        >
          <Card
            className={cn(
              "h-full gap-2 p-2 transition-shadow hover:ring-foreground/30",
              value === theme.name && "ring-2 ring-foreground hover:ring-foreground",
            )}
          >
            <div className="flex h-10 gap-1.5">
              {/* A background image degrades to the plain tile if it cannot load. */}
              <span
                aria-hidden
                className="size-10 shrink-0 rounded-md bg-muted bg-cover bg-center"
                style={{
                  backgroundImage: `url("${previewUrl(THEME_ROOM_PREVIEWS["living-room"][theme.id as ThemeId], 120, 120)}")`,
                }}
              />
              <span className="flex flex-1 overflow-hidden rounded-md">
                {theme.swatches.map((color) => (
                  <span key={color} className="flex-1" style={{ backgroundColor: color }} />
                ))}
              </span>
            </div>
            <div>
              <p className="text-xs leading-tight font-medium">{theme.name}</p>
              <p className="mt-1 text-[11px] leading-tight text-muted-foreground">
                {theme.tagline}
              </p>
            </div>
          </Card>
        </button>
      ))}
    </div>
  );
}
