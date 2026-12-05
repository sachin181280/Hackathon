import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSampleRoom, isStylePreview } from "@/lib/theme-previews";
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

  return (
    <aside className="space-y-6 border-b bg-background p-4 lg:w-90 lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-b-0">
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

      <div className="space-y-2">
        <Button
          size="lg"
          className="w-full"
          aria-describedby={brushMode ? "restyle-hint" : undefined}
          disabled={!original || uploading || busy !== null || brushMode}
          onClick={studio.generate}
        >
          {generating ? <Loader2 className="animate-spin" /> : <Sparkles />}
          {generating ? "Designing…" : "Generate Room Design"}
        </Button>
        {brushMode && (
          <p id="restyle-hint" className="text-center text-xs text-muted-foreground">
            Exit Brush Edit to restyle the whole room
          </p>
        )}
      </div>
    </aside>
  );
}
