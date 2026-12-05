"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { CONTACT_EMAIL, focusRing, primaryButton } from "./ui";

const TOPICS = ["General Question", "Product Feedback", "Design Collaboration", "Feature Request"];

type Errors = Partial<Record<"name" | "email" | "message", string>>;

const field = cn(
  "mt-1 w-full rounded-xl border border-warm-line bg-white px-4 py-2.5 aria-invalid:border-clay-dark",
  focusRing,
);

/** There is no mail backend, so a valid form opens the visitor's own email app. */
export function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [draftUrl, setDraftUrl] = useState<string | null>(null);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    const [name, email, topic, message] = ["name", "email", "topic", "message"].map(value);

    const found: Errors = {};
    if (!name) found.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) found.email = "Enter a valid email address.";
    if (message.length < 10) found.message = "Write at least 10 characters.";
    setErrors(found);

    const firstError = Object.keys(found)[0];
    if (firstError) {
      setDraftUrl(null);
      (form.elements.namedItem(firstError) as HTMLElement).focus();
      return;
    }
    const url = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`${topic} from ${name}`)}&body=${encodeURIComponent(`${message}\n\n${name}\n${email}`)}`;
    setDraftUrl(url);
    window.location.href = url;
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

  return (
    <form noValidate onSubmit={submit} onChange={() => setDraftUrl(null)} className="space-y-4">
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
      <p role="status" className="text-sm text-umber">
        {draftUrl && (
          <>
            Your email app should now show a draft. Press send there to reach us. Nothing opened?{" "}
            <a href={draftUrl} className="font-semibold underline">
              Open the draft
            </a>
            .
          </>
        )}
      </p>
    </form>
  );
}
