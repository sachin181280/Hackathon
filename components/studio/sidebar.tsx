import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSampleRoom, isStylePreview } from "@/lib/theme-previews";
import { findTheme } from "@/lib/themes";
import { StyleReference } from "./style-reference";
import { ThemePicker } from "./theme-picker";
import { Uploader } from "./uploader";
import type { Studio } from "./use-studio";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-3 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
      {children}
    </h2>
  );
}

export function Sidebar({ studio }: { studio: Studio }) {
  const { original, uploading, busy, brushMode } = studio;
  const generating = busy === "restyle";
  const generateLabel = `Generate ${findTheme(studio.theme)?.shortName ?? "Room"} Design`;

  return (
    // Desktop: the controls scroll and the action bar stays put. Small screens scroll the
    // page, so the bar sticks to the bottom of the viewport instead.
    <aside className="flex flex-col border-b bg-background lg:min-h-0 lg:w-90 lg:shrink-0 lg:border-r lg:border-b-0">
      <div className="space-y-6 p-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
      <section>
        <SectionTitle>Room photo</SectionTitle>
        <Uploader
          selectedUrl={original?.imageUrl}
          uploading={uploading}
          disabled={busy !== null}
          onFile={studio.selectFile}
          onSample={studio.selectSample}
          uploads={studio.uploads}
          activeKey={studio.activeKey}
          onUpload={studio.selectUpload}
        />
      </section>

      <section>
        <SectionTitle>Theme</SectionTitle>
        <ThemePicker value={studio.theme} disabled={busy !== null} onChange={studio.setTheme} />
        {/* While previewing, the canvas already shows the style. */}
        {original && !isStylePreview(studio.history) && (
          <StyleReference theme={studio.theme} roomId={getSampleRoom(original.imageUrl)?.id} />
        )}
      </section>

      <section className="space-y-2">
        <Label htmlFor="preferences">Style Preferences &amp; Colors (optional)</Label>
        <Input
          id="preferences"
          value={studio.preferences}
          maxLength={300}
          disabled={busy !== null}
          placeholder="warm oak wood, sage green accents, cozy lighting"
          onChange={(e) => studio.setPreferences(e.target.value)}
        />
      </section>

      </div>

      <div className="sticky bottom-0 z-20 shrink-0 space-y-2 border-t bg-background/95 p-4 backdrop-blur lg:static">
        <Button
          size="lg"
          className="h-11 w-full text-base font-semibold shadow-md"
          aria-describedby="restyle-hint"
          disabled={!original || uploading || busy !== null || brushMode}
          onClick={studio.generate}
        >
          {generating ? <Loader2 className="animate-spin" /> : <Sparkles />}
          {generating ? "Designing…" : generateLabel}
        </Button>
        <p id="restyle-hint" className="text-center text-xs text-muted-foreground">
          {brushMode
            ? "Exit Brush Edit to restyle the whole room"
            : !original
              ? "Upload a photo or pick a sample room first"
              : "Restyles the whole room"}
        </p>
      </div>
    </aside>
  );
}
