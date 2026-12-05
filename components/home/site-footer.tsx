import Link from "next/link";
import { cn } from "@/lib/utils";
import { container, focusRing, primaryButton, SECTIONS, Wordmark } from "./ui";

export function SiteFooter() {
  return (
    <footer className="bg-espresso py-14 text-alabaster">
      <div className={cn(container, "space-y-8")}>
        <div className="flex flex-wrap items-center justify-between gap-6">
          <Wordmark />
          <Link href="/studio" className={primaryButton}>
            Open Design Studio
          </Link>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-7 gap-y-2 text-sm text-sand">
          {SECTIONS.map((section) => (
            <a key={section.href} href={section.href} className={cn("rounded hover:text-white", focusRing)}>
              {section.label}
            </a>
          ))}
        </nav>
        <div className="flex flex-wrap justify-between gap-2 border-t border-white/15 pt-6 text-sm text-sand/80">
          <p>Built by Sachin Gupta, Reshma Chavan &amp; Sainath</p>
          <p>Room photos from Unsplash</p>
        </div>
      </div>
    </footer>
  );
}
