import type { Metadata } from "next";
import { Studio } from "@/components/studio/studio";

export const metadata: Metadata = {
  title: "Design Studio · Roomcraft-AI",
};

export default function StudioPage() {
  return <Studio />;
}
