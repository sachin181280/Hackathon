import { ContactForm } from "./contact-form";
import { container, heading } from "./ui";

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
          </div>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
