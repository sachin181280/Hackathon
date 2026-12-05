import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { Contact } from "@/components/home/contact";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteNav } from "@/components/home/site-nav";
import { Story } from "@/components/home/story";
import { Transformations } from "@/components/home/transformations";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

export const metadata: Metadata = {
  title: "Roomcraft-AI · See a room before you buy for it",
  description:
    "Test wall colors, wood tones and sofa fabrics on a photo of your own room before buying.",
};

export default function HomePage() {
  return (
    <div
      data-homepage
      className={`${fraunces.variable} ${jakarta.variable} bg-alabaster font-humanist text-espresso`}
    >
      <SiteNav />
      <main>
        <Hero />
        <HowItWorks />
        <Transformations />
        <Story />
        <Contact />
      </main>
      <SiteFooter />
    </div>
  );
}
