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
            if (!busy) onApply(instruction.trim());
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
          <Button type="submit" disabled={busy}>
            {isCustomizing ? <Loader2 className="animate-spin" /> : <Wand2 />}
            {isCustomizing ? "Applying Edit..." : "Apply Edit"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
