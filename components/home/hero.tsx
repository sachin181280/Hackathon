import Link from "next/link";
import { BeforeAfterSlider } from "@/components/studio/before-after-slider";
import { cn } from "@/lib/utils";
import { container, focusRing, primaryButton } from "./ui";

export function Hero() {
  return (
    <section className={cn(container, "grid items-center gap-12 py-16 lg:grid-cols-[1fr_1.1fr] lg:py-24")}>
      <div>
        <p className="inline-block rounded-full bg-sage/15 px-3 py-1 text-xs font-semibold tracking-widest text-sage uppercase">
          AI Interior Studio
        </p>
        <h1 className="mt-5 font-editorial text-4xl leading-[1.1] tracking-tight sm:text-5xl xl:text-6xl">
          See how a room feels before you spend a rupee or dollar.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-umber">
          Upload a photo of your living room, bedroom, or office. Preview four cohesive interior
          styles, designed to keep your windows, walls, and layout in place, or brush a single sofa
          to test a new fabric.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/studio" className={primaryButton}>
            Try It on Your Room →
          </Link>
          <a
            href="#transformations"
            className={cn(
              "inline-flex items-center rounded-full border border-warm-line bg-white/60 px-6 py-3 font-semibold hover:bg-linen",
              focusRing,
            )}
          >
            See Before &amp; After
          </a>
        </div>
      </div>

      <figure className="rounded-2xl border border-warm-line bg-white p-3 shadow-xl shadow-espresso/10">
        <div className="relative aspect-3/2 overflow-hidden rounded-xl bg-sand">
          <BeforeAfterSlider beforeUrl="/home/hero-before.jpg" afterUrl="/home/hero-after.jpg" />
        </div>
        <figcaption className="px-1 pt-3 text-sm text-umber">
          A sample living room, restyled as Contemporary Indian Luxury. Drag to compare.
        </figcaption>
      </figure>
    </section>
  );
}
