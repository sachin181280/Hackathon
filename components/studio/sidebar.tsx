import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  const { source, uploading, generating } = studio;

  return (
    <aside className="space-y-6 border-b bg-background p-4 lg:w-90 lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-b-0">
      <section>
        <SectionTitle>Room photo</SectionTitle>
        <Uploader
          selectedUrl={source?.imageUrl}
          uploading={uploading}
          disabled={generating}
          onFile={studio.selectFile}
          onSample={studio.selectSample}
        />
      </section>

      <section>
        <SectionTitle>Theme</SectionTitle>
        <ThemePicker value={studio.theme} disabled={generating} onChange={studio.setTheme} />
      </section>

      <section className="space-y-2">
        <Label htmlFor="preferences">Style Preferences &amp; Colors (optional)</Label>
        <Input
          id="preferences"
          value={studio.preferences}
          maxLength={300}
          disabled={generating}
          placeholder="warm oak wood, sage green accents, cozy lighting"
          onChange={(e) => studio.setPreferences(e.target.value)}
        />
      </section>

      <Button
        size="lg"
        className="w-full"
        disabled={!source || uploading || generating}
        onClick={studio.generate}
      >
        {generating ? <Loader2 className="animate-spin" /> : <Sparkles />}
        {generating ? "Designing…" : "Generate Room Design"}
      </Button>
    </aside>
  );
}
