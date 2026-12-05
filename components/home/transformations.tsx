import { TransformationCard, type Transformation } from "./transformation-card";
import { container, heading } from "./ui";

const ROOMS: Transformation[] = [
  {
    image: "japandi",
    title: "Living Room Restyle (Japandi)",
    note: "Replaced dark, heavy tones with pale oak, warm plaster, and linen seating while keeping the existing window frame and floor layout.",
    persona: "Priya & Arjun, Bengaluru",
  },
  {
    image: "sofa",
    title: "Single-Sofa Isolation (Sage Green Brush Edit)",
    note: "Brushed only the right-hand sofa to test a muted sage fabric; the left sofa and wall art remained untouched.",
    persona: "Maya R., New Jersey",
  },
  {
    image: "midcentury",
    title: "Family Lounge Refresh (Warm Mid-Century)",
    note: "Tested warm walnut accents and cognac leather tones across the main seating area before ordering custom upholstery.",
    persona: "Elena & David, Austin",
  },
];

export function Transformations() {
  return (
    <section id="transformations" className="scroll-mt-16 py-20 lg:py-24">
      <div className={container}>
        <h2 className={heading}>Transformations</h2>
        <p className="mt-3 max-w-2xl text-umber">
          Each pair was made with Roomcraft-AI from a stock photo. The households are illustrative,
          not customer reviews.
        </p>
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {ROOMS.map((room) => (
            <TransformationCard key={room.image} {...room} />
          ))}
        </div>
      </div>
    </section>
  );
}
