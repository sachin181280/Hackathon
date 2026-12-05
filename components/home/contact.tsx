import { cn } from "@/lib/utils";
import { ContactForm } from "./contact-form";
import { CONTACT_EMAIL, container, focusRing, heading } from "./ui";

export function Contact() {
  return (
    <section id="contact" className="scroll-mt-16 py-20 lg:py-24">
      <div className={container}>
        <div className="grid gap-10 rounded-2xl border border-warm-line bg-linen p-7 sm:p-12 lg:grid-cols-2">
          <div>
            <h2 className={heading}>Contact &amp; Feedback</h2>
            <p className="mt-5 text-lg leading-relaxed text-umber">
              Questions, styling feedback, or ideas for v2? Send us a note.
            </p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className={cn("mt-5 inline-block rounded font-semibold text-clay-dark hover:underline", focusRing)}
            >
              {CONTACT_EMAIL}
            </a>
          </div>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
