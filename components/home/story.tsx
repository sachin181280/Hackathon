import { cn } from "@/lib/utils";
import { container, heading } from "./ui";

export function Story() {
  return (
    <section id="our-story" className="scroll-mt-16 bg-sand py-20 lg:py-24">
      <div className={cn(container, "grid gap-10 lg:grid-cols-[1fr_1.5fr]")}>
        <h2 className={heading}>Why We Built Roomcraft-AI</h2>
        <div className="space-y-5 text-lg leading-relaxed">
          <p>
            Furnishing a home is personal, expensive, and surprisingly stressful. Most people make
            decisions off tiny fabric swatches or mood boards that look nothing like their actual
            living room at 5 PM.
          </p>
          <p>
            When our team—<strong>Sachin Gupta, Reshma Chavan, and Sainath</strong>—tested existing
            AI room generators, we ran into two dealbreakers: they moved walls and windows that
            weren’t moving, and changing one sofa recolored every couch in the room.
          </p>
          <p>
            We built Roomcraft-AI to fix both problems—giving homeowners and renters a calm,
            straightforward workspace to test full-room styles and isolate single-furniture edits
            with confidence.
          </p>
        </div>
      </div>
    </section>
  );
}
