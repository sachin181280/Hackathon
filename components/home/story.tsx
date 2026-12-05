import { cn } from "@/lib/utils";
import { container, heading } from "./ui";

export function Story() {
  return (
    <section id="our-story" className="scroll-mt-16 bg-sand py-20 lg:py-24">
      <div className={cn(container, "grid gap-10 lg:grid-cols-[1fr_1.5fr]")}>
        <h2 className={heading}>Why We Built Roomcraft-AI</h2>
        <div className="space-y-5 text-lg leading-relaxed">
          <p>
            Every homeowner knows the paralysis of staring at a bare living room or a dated
            sofa—holding a 2-inch fabric swatch from a furniture store and trying to guess how a
            ₹1.5 lakh couch or a fresh coat of warm plaster will actually look at 6 PM under your
            own ceiling lights.
          </p>
          <p>
            When <strong>Sachin Gupta, Reshma Chavan, and Sainath</strong> tested existing AI
            interior tools while planning real home updates, we hit two frustrating walls: they
            moved windows and structural walls that cannot move, and trying to change the fabric on
            one sofa recolored every couch in the room.
          </p>
          <p>
            We built <strong>Roomcraft-AI</strong> to give families and renters a calm, honest
            preview before buying—letting you test full room aesthetics while keeping your
            architecture intact, or brush a single piece of furniture to see a new color in seconds.
          </p>
        </div>
      </div>
    </section>
  );
}
