/* eslint-disable @next/next/no-img-element -- data URLs and remote renders */
import { Brush, ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BeforeAfterSlider } from "./before-after-slider";
import { DesignBrief } from "./design-brief";
import type { Studio } from "./use-studio";

export function Canvas({ studio }: { studio: Studio }) {
  const { source, result, generating, error, notice } = studio;
  const ratio = source ? source.width / source.height : 3 / 2;

  return (
    <main className="flex min-w-0 flex-1 flex-col gap-4 bg-muted/40 p-4 sm:p-6 lg:overflow-y-auto">
      <Tabs defaultValue="canvas" className="gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TabsList>
            <TabsTrigger value="canvas">Canvas</TabsTrigger>
            <TabsTrigger value="brief" disabled={!result}>
              Design Brief
            </TabsTrigger>
          </TabsList>
          {/* Phase 2 wires this up. */}
          <Button variant="outline" disabled title="Coming in Phase 2">
            <Brush />
            Customize Specific Item (Brush Edit)
          </Button>
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="rounded-lg border bg-background px-3 py-2 text-sm text-muted-foreground">
            {notice}
          </p>
        )}

        <TabsContent value="canvas" className="space-y-3">
          <div
            className="relative mx-auto w-full overflow-hidden rounded-xl border bg-background"
            style={{ aspectRatio: ratio, maxWidth: `calc(72vh * ${ratio})` }}
          >
            {!source ? (
              <div className="flex size-full flex-col items-center justify-center gap-2 p-6 text-center text-muted-foreground">
                <ImageIcon className="size-8" />
                <p className="text-sm">Upload a room photo or pick a sample to begin.</p>
              </div>
            ) : result ? (
              <BeforeAfterSlider
                key={result.generatedImageUrl}
                beforeUrl={source.previewUrl}
                afterUrl={result.generatedImageUrl}
              />
            ) : (
              <>
                <img src={source.previewUrl} alt={source.label} className="size-full object-cover" />
                {generating && (
                  <div role="status" aria-label="Generating design" className="absolute inset-0">
                    <Skeleton className="size-full rounded-none bg-stone-200/70" />
                    <p className="absolute inset-x-0 bottom-4 mx-auto w-fit rounded-full bg-background px-3 py-1 text-sm shadow">
                      Reading the room and rendering your design…
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
          {result?.demo && (
            <div className="flex justify-center">
              <Badge variant="outline">Demo: sample image, not generated from your photo</Badge>
            </div>
          )}
        </TabsContent>

        <TabsContent value="brief">{result && <DesignBrief result={result} />}</TabsContent>
      </Tabs>
    </main>
  );
}
