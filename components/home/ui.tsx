import Link from "next/link";
import { House } from "lucide-react";
import { cn } from "@/lib/utils";

export const CONTACT_EMAIL = "hello@roomcraft-ai.design";

export const SECTIONS = [
  { href: "#how-it-works", label: "How It Works" },
  { href: "#transformations", label: "Transformations" },
  { href: "#our-story", label: "Our Story" },
  { href: "#contact", label: "Contact" },
];

export const focusRing =
  "outline-none focus-visible:ring-3 focus-visible:ring-clay/60 focus-visible:ring-offset-2 focus-visible:ring-offset-alabaster";

export const primaryButton = cn(
  "inline-flex items-center justify-center rounded-full bg-clay px-6 py-3 font-semibold text-white transition-colors hover:bg-clay-dark",
  focusRing,
);

export const container = "mx-auto w-full max-w-6xl px-5 sm:px-8";

export const heading = "font-editorial text-3xl leading-tight tracking-tight sm:text-4xl";

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2 rounded-md", focusRing, className)}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-clay text-white">
        <House className="size-4" aria-hidden />
      </span>
      <span className="font-editorial text-xl font-semibold">Roomcraft-AI</span>
    </Link>
  );
}
