"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { focusRing, primaryButton } from "./ui";

const TOPICS = ["General Question", "Product Feedback", "Design Collaboration", "Feature Request"];

type Errors = Partial<Record<"name" | "email" | "message", string>>;

const field = cn(
  "mt-1 w-full rounded-xl border border-warm-line bg-white px-4 py-2.5 aria-invalid:border-clay-dark",
  focusRing,
);

/** There is no backend yet, so nothing is sent or stored, and the confirmation says so. */
export function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const confirmation = useRef<HTMLDivElement>(null);

  // The form is replaced on submit, so move focus to what replaced it.
  useEffect(() => {
    if (submitted) confirmation.current?.focus();
  }, [submitted]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    const [name, email, message] = ["name", "email", "message"].map(value);

    const found: Errors = {};
    if (!name) found.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) found.email = "Enter a valid email address.";
    if (message.length < 10) found.message = "Write at least 10 characters.";
    setErrors(found);

    const firstError = Object.keys(found)[0];
    if (firstError) {
      (form.elements.namedItem(firstError) as HTMLElement).focus();
      return;
    }
    setSubmitted(true);
  }

  const describe = (key: keyof Errors) => ({
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `${key}-error` : undefined,
  });
  const error = (key: keyof Errors) =>
    errors[key] && (
      <span id={`${key}-error`} className="mt-1 block text-sm font-normal text-clay-dark">
        {errors[key]}
      </span>
    );

  if (submitted) {
    return (
      <div
        ref={confirmation}
        tabIndex={-1}
        role="status"
        className={cn(
          "flex flex-col items-start justify-center rounded-2xl border border-warm-line bg-alabaster p-8 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500",
          focusRing,
        )}
      >
        <p className="font-editorial text-2xl leading-snug">Thank you for writing.</p>
        <p className="mt-3 leading-relaxed text-umber">
          This is a demo form, so your note was not sent to Sachin, Reshma &amp; Sainath or saved.
        </p>
        <button type="button" onClick={() => setSubmitted(false)} className={cn(primaryButton, "mt-6")}>
          Send Another Note
        </button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          Name
          <input name="name" autoComplete="name" className={field} {...describe("name")} />
          {error("name")}
        </label>
        <label className="block text-sm font-semibold">
          Email
          <input name="email" type="email" autoComplete="email" className={field} {...describe("email")} />
          {error("email")}
        </label>
      </div>
      <label className="block text-sm font-semibold">
        Topic
        <select name="topic" className={field}>
          {TOPICS.map((topic) => (
            <option key={topic}>{topic}</option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-semibold">
        Message
        <textarea name="message" rows={5} className={field} {...describe("message")} />
        {error("message")}
      </label>
      <button type="submit" className={primaryButton}>
        Send Message
      </button>
    </form>
  );
}
