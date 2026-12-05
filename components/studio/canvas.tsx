/* eslint-disable @next/next/no-img-element -- data URLs and remote renders */
import { useEffect, useRef, useState } from "react";
import { Brush, ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getSampleRoom, isStylePreview } from "@/lib/theme-previews";
import { BeforeAfterSlider } from "./before-after-slider";
import { BrushEditor } from "./brush-editor";
import { DesignBrief } from "./design-brief";
import { Filmstrip } from "./filmstrip";
import { FinalDesign } from "./final-design";
import { ImageFrame } from "./image-frame";
import { ThemePreview } from "./theme-preview";
import type { Studio } from "./use-studio";

export function Canvas({ studio }: { studio: Studio }) {
  const { original, current, history, busy, isCustomizing, brushMode, notice, uploading } = studio;
  const [tab, setTab] = useState("canvas");
  const [brushError, setBrushError] = useState<string | null>(null);
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const error = studio.error ?? brushError;
  const ratio = (current && ratios[current.imageUrl]) || 3 / 2;
  const hasBrief = Boolean(current?.prompt);
  const activeTab = hasBrief ? tab : "canvas";
  const alertRef = useRef<HTMLParagraphElement>(null);
  // A sample room with nothing generated yet shows a static example of the theme.
  const previewRoom =
    !busy && isStylePreview(history) ? getSampleRoom(original?.imageUrl) : undefined;

  // The edit bar sits low on the page, so bring a new error into view (once).
  useEffect(() => {
    if (error) alertRef.current?.scrollIntoView({ block: "nearest" });
  }, [error]);

  function recordRatio(url: string, image: HTMLImageElement | null) {
    if (!image?.complete || !image.naturalWidth) return;
    const value = image.naturalWidth / image.naturalHeight;
    setRatios((known) => (known[url] === value ? known : { ...known, [url]: value }));
  }

  return (
    <main className="flex min-w-0 flex-1 flex-col gap-4 bg-muted/40 p-4 sm:p-6 lg:overflow-y-auto">
      <Tabs value={activeTab} onValueChange={setTab} className="gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TabsList>
            <TabsTrigger value="canvas">Canvas</TabsTrigger>
            <TabsTrigger value="brief" disabled={!hasBrief}>
              Design Brief
            </TabsTrigger>
          </TabsList>
          <Button
            variant={brushMode ? "default" : "outline"}
            aria-pressed={brushMode}
            disabled={!current || uploading || busy !== null}
            onClick={() => {
              setBrushError(null);
              setTab("canvas");
              studio.setBrushMode(!brushMode);
            }}
          >
            <Brush />
            Customize Specific Item (Brush Edit)
          </Button>
        </div>

        {error && (
          <p
            role="alert"
            ref={alertRef}
            className="break-words rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="rounded-lg border bg-background px-3 py-2 text-sm text-muted-foreground">
            {notice}
          </p>
        )}

        <TabsContent value="canvas" className="space-y-3">
          {!original || !current ? (
            <ImageFrame ratio={3 / 2}>
              <div className="flex size-full flex-col items-center justify-center gap-2 p-6 text-center text-muted-foreground">
                <ImageIcon className="size-8" />
                <p className="text-sm">Upload a room photo or pick a sample to begin.</p>
              </div>
            </ImageFrame>
          ) : brushMode ? (
            <BrushEditor
              designId={current.id}
              imageUrl={current.imageUrl}
              busy={busy !== null}
              isCustomizing={isCustomizing}
              onApply={(instruction, brush) => {
                setBrushError(null);
                studio.applyEdit(instruction, brush);
              }}
              onExit={() => {
                setBrushError(null);
                studio.setBrushMode(false);
              }}
              onError={setBrushError}
            />
          ) : previewRoom ? (
            <ImageFrame ratio={3 / 2}>
              <ThemePreview room={previewRoom} theme={studio.theme} />
            </ImageFrame>
          ) : (
            <ImageFrame ratio={ratio}>
              {/* Also measures the current image so the frame matches it. */}
              <img
                key={current.imageUrl}
                ref={(image) => recordRatio(current.imageUrl, image)}
                src={current.imageUrl}
                crossOrigin="anonymous"
                alt={current.label}
                className="size-full object-cover"
                onLoad={(e) => recordRatio(current.imageUrl, e.currentTarget)}
                onError={() => setBrushError("The image for this version could not be loaded.")}
              />
              {current.kind !== "original" && (
                <BeforeAfterSlider
                  key={current.id}
                  beforeUrl={original.imageUrl}
                  afterUrl={current.imageUrl}
                />
              )}
              {busy && (
                <div role="status" aria-label="Generating design" className="absolute inset-0">
                  <Skeleton className="size-full rounded-none bg-stone-200/70" />
                  <p className="absolute inset-x-0 bottom-4 mx-auto w-fit rounded-full bg-background px-3 py-1 text-sm shadow">
                    Reading the room and rendering your design…
                  </p>
                </div>
              )}
            </ImageFrame>
          )}

          {current?.demo && (
            <div className="flex justify-center">
              <Badge variant="outline" className="h-auto text-center whitespace-normal">
                {current.kind === "customized"
                  ? "Demo: edits are simulated, so the picture is unchanged"
                  : "Demo: sample image, not generated from your photo"}
              </Badge>
            </div>
          )}

          {history.entries.length > 0 && (
            <>
              {current && current.kind !== "original" && (
                <FinalDesign
                  key={current.id}
                  design={current}
                  disabled={busy !== null}
                  onSelect={() => studio.markFinalPick(current.id)}
                />
              )}
              <Filmstrip
                entries={history.entries}
                activeId={current?.id}
                disabled={busy !== null}
                onSelect={(id) => {
                  setBrushError(null);
                  studio.selectDesign(id);
                }}
                onToggleFavorite={studio.toggleFavorite}
                onDelete={(id) => {
                  setBrushError(null);
                  studio.deleteDesign(id);
                }}
              />
            </>
          )}
        </TabsContent>

        <TabsContent value="brief">
          {current && hasBrief && <DesignBrief design={current} />}
        </TabsContent>
      </Tabs>
    </main>
  );
}
