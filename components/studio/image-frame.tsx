/** Centred frame that keeps an aspect ratio and fits within the viewport height. */
export function ImageFrame({ ratio, children }: { ratio: number; children: React.ReactNode }) {
  return (
    <div
      className="relative mx-auto w-full overflow-hidden rounded-xl border bg-background"
      style={{ aspectRatio: ratio, maxWidth: `calc(64vh * ${ratio})` }}
    >
      {children}
    </div>
  );
}
