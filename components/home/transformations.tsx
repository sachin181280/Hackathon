import { TransformationCard, type Transformation } from "./transformation-card";
import { container, heading } from "./ui";

const ROOMS: Transformation[] = [
  {
    image: "japandi",
    title: "Living Room Restyle (Japandi)",
    note: "Japandi theme: dark, heavy tones swapped for pale oak, warm plaster and linen seating.",
  },
  {
    image: "sofa",
    title: "Single-Sofa Isolation (Sage Green Brush Edit)",
    note: "Brush edit: only the right-hand sofa changed to muted sage. The left sofa and wall art stayed as they were.",
  },
  {
    image: "midcentury",
    title: "Family Lounge Refresh (Warm Mid-Century)",
    note: "Warm Mid-Century theme: walnut accents and cognac leather across the main seating area.",
  },
];

export function Transformations() {
  return (
    <section id="transformations" className="scroll-mt-16 py-20 lg:py-24">
      <div className={container}>
        <h2 className={heading}>Transformations</h2>
        <p className="mt-3 max-w-2xl text-umber">
          Each pair was made with Roomcraft-AI from a stock photo. They are examples, not customer
          reviews.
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
