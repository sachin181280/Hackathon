import { customMaterial, SWATCHES } from "@/lib/swatches";
import { cn } from "@/lib/utils";

interface SwatchBarProps {
  instruction: string;
  disabled: boolean;
  onPick: (material: string, hex: string) => void;
}

const circle =
  "size-8 rounded-full border border-foreground/15 outline-none transition-transform hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";
const selected = "ring-2 ring-foreground ring-offset-2 ring-offset-card";

export function SwatchBar({ instruction, disabled, onPick }: SwatchBarProps) {
  const text = instruction.toLowerCase();
  const custom = /custom color (#[0-9a-f]{6})/.exec(text)?.[1];

  return (
    <div role="group" aria-label="Color and material swatches" className="space-y-2">
      <p className="text-xs text-muted-foreground">Color &amp; Material</p>
      <div className="flex flex-wrap items-center gap-3">
        {SWATCHES.map(({ name, hex }) => (
          <button
            key={name}
            type="button"
            title={name}
            aria-label={name}
            aria-pressed={text.includes(name.toLowerCase())}
            disabled={disabled}
            onClick={() => onPick(name, hex)}
            className={cn(circle, text.includes(name.toLowerCase()) && selected)}
            style={{ backgroundColor: hex }}
          />
        ))}
        <label
          title="Custom color"
          className={cn(
            circle,
            "relative cursor-pointer overflow-hidden focus-within:ring-3 focus-within:ring-ring",
            custom && selected,
            disabled && "pointer-events-none opacity-50",
          )}
          style={{
            background:
              custom ?? "conic-gradient(#e5484d, #f5d90a, #30a46c, #0091ff, #8e4ec6, #e5484d)",
          }}
        >
          <input
            type="color"
            aria-label="Custom color"
            value={custom ?? "#888888"}
            disabled={disabled}
            onChange={(e) => onPick(customMaterial(e.target.value), e.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
      </div>
    </div>
  );
}
