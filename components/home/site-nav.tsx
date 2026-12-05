import Link from "next/link";
import { cn } from "@/lib/utils";
import { container, focusRing, primaryButton, SECTIONS, Wordmark } from "./ui";

export function SiteNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-warm-line bg-alabaster/95 backdrop-blur">
      <div className={cn(container, "flex h-16 items-center justify-between gap-4")}>
        <Wordmark />
        <nav aria-label="Page sections" className="hidden gap-7 text-sm text-umber lg:flex">
          {SECTIONS.map((section) => (
            <a key={section.href} href={section.href} className={cn("rounded hover:text-espresso", focusRing)}>
              {section.label}
            </a>
          ))}
        </nav>
        <Link href="/studio" className={cn(primaryButton, "px-4 py-2 text-sm whitespace-nowrap")}>
          <span className="sm:hidden">Open Studio →</span>
          <span className="hidden sm:inline">Open Design Studio →</span>
        </Link>
      </div>
    </header>
  );
}
