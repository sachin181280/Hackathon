import { useState } from "react";
import { Loader2, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { applySwatch } from "@/lib/swatches";
import { SwatchBar } from "./swatch-bar";

const SUGGESTIONS = [
  "Change to tan cognac leather",
  "Swap to warm oak wood",
  "Make wall sage green",
  "Add indoor fiddle-leaf fig plant",
];

interface EditBarProps {
  painted: boolean;
  busy: boolean;
  isCustomizing: boolean;
  onColorPick: (hex: string) => void;
  /** Receives the trimmed instruction, which may be empty. */
  onApply: (instruction: string) => void;
}

export function EditBar({ painted, busy, isCustomizing, onColorPick, onApply }: EditBarProps) {
  const [instruction, setInstruction] = useState("");
  const ready = instruction.trim().length > 0;
  const hint = ready
    ? null
    : painted
      ? "Now describe the change or pick a swatch"
      : "Brush an area on the photo or describe a change first";

  return (
    <Card>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-medium">Edit Selected Area</h2>
          <p className="text-xs text-muted-foreground">
            {painted ? "Area selected" : "Paint over an item, or just describe it"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((suggestion) => (
            <Button
              key={suggestion}
              variant="outline"
              size="xs"
              disabled={busy}
              onClick={() => setInstruction(suggestion)}
            >
              {suggestion}
            </Button>
          ))}
        </div>
        <SwatchBar
          instruction={instruction}
          disabled={busy}
          onPick={(material, hex) => {
            onColorPick(hex);
            setInstruction((current) => applySwatch(current, material));
          }}
        />
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (ready && !busy) onApply(instruction.trim());
          }}
        >
          <Input
            aria-label="Edit instruction"
            value={instruction}
            maxLength={300}
            disabled={busy}
            placeholder="change the orange accent chairs to tan leather"
            onChange={(e) => setInstruction(e.target.value)}
          />
          {/* The wrapper carries the tooltip: disabled buttons receive no hover. */}
          <span title={hint ?? undefined}>
            <Button
              type="submit"
              variant={ready ? "default" : "outline"}
              aria-describedby={hint ? "apply-hint" : undefined}
              disabled={!ready || busy}
            >
              {isCustomizing ? <Loader2 className="animate-spin" /> : <Wand2 />}
              {isCustomizing ? "Applying Edit..." : "Apply Edit"}
            </Button>
          </span>
        </form>
        {hint && (
          <p id="apply-hint" className="text-right text-xs text-muted-foreground">
            {hint}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
