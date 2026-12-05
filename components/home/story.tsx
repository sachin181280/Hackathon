import { cn } from "@/lib/utils";
import { container, heading } from "./ui";

const FOUNDERS = [
  {
    name: "Sachin",
    role: "The Tech Architect",
    story:
      "Treated furnishing his new 3BHK like a spreadsheet problem—measuring walls and ordering sleek pieces online. Everything arrived on schedule, except the “warm oak” dining table clashed with his cool floor tiles and the centerpiece sofa overwhelmed the living room. He lost a small fortune in restocking fees.",
  },
  {
    name: "Reshma",
    role: "The Overwhelmed Homeowner",
    story:
      "Hired a freelance decorator who promised a magazine-ready makeover. Months and triple her original budget later, she had glossy 3D renders that ignored real-world lighting, outlet placement, and everyday comfort.",
  },
  {
    name: "Sainath",
    role: "The Retail Buyer",
    story:
      "Spent five years sourcing home decor and furniture, watching thousands of buyers return pieces that looked great under showroom spotlights but clashed at home because nobody can judge scale, lighting, or fabric color from a tiny swatch.",
  },
];

export function Story() {
  return (
    <section id="our-story" className="scroll-mt-16 bg-sand py-20 lg:py-24">
      <div className={container}>
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-widest text-umber uppercase">Our Story</p>
          <h2 className={cn(heading, "mt-3")}>
            Three Strangers, One Unassembled Sofa, and a Shared Mistake
          </h2>
          <p className="mt-5 text-lg leading-relaxed">
            Before co-founding <strong>Roomcraft-AI</strong>, Sachin, Reshma, and Sainath had nothing
            in common except a costly mistake: trying to furnish a home without seeing how pieces
            actually fit their space.
          </p>
        </div>

        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {FOUNDERS.map((founder) => (
            <li key={founder.name} className="rounded-2xl border border-warm-line bg-alabaster p-7">
              <h3 className="font-editorial text-xl">{founder.name}</h3>
              <p className="mt-1 text-sm font-semibold text-clay-dark">{founder.role}</p>
              <p className="mt-4 leading-relaxed text-umber">{founder.story}</p>
            </li>
          ))}
        </ul>

        <div className="mt-10 max-w-3xl space-y-5 text-lg leading-relaxed">
          <p>
            Their paths crossed on a rainy Saturday afternoon at a furniture clearance
            warehouse—Sachin offloading a mismatched armchair at a steep loss, Reshma hunting for a
            dining table, and Sainath helping liquidate leftover stock. Over filter coffee nearby,
            they sketched the first wireframe on the back of a warehouse receipt:{" "}
            <strong>Sainath</strong> brought material and retail realism, <strong>Reshma</strong> set
            the guardrails for livability and lighting, and <strong>Sachin</strong> built the
            dual-model AI engine that is designed to keep your room’s layout in place while letting
            you test themes or brush a single sofa in seconds.
          </p>
          <p className="font-editorial text-2xl leading-snug italic">
            We built Roomcraft-AI on one simple promise: see how a room feels in your actual space
            before you spend a single rupee.
          </p>
        </div>
      </div>
    </section>
  );
}
