import { container, heading } from "./ui";

const STEPS = [
  {
    number: "01",
    title: "Start with your actual room",
    body: "Upload a photo from your phone or laptop, or pick one of our built-in room presets.",
  },
  {
    number: "02",
    title: "Compare four cohesive styles",
    body: (
      <>
        Test <em>Japandi</em>, <em>Warm Mid-Century</em>, <em>Indian Luxury</em>, and{" "}
        <em>Industrial Loft</em> side by side. Each is designed to keep your windows, walls, and layout in place.
      </>
    ),
  },
  {
    number: "03",
    title: "Edit one piece at a time",
    body: "Brush over a single couch, chair, or surface to change its color or texture while leaving the rest of the room untouched.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-16 bg-linen py-20 lg:py-24">
      <div className={container}>
        <h2 className={heading}>How It Works</h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((step) => (
            <li key={step.number} className="rounded-2xl border border-warm-line bg-alabaster p-7">
              <span className="font-editorial text-3xl text-clay">{step.number}</span>
              <h3 className="mt-4 font-editorial text-xl">{step.title}</h3>
              <p className="mt-3 leading-relaxed text-umber">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
