"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import type { HealthResponse } from "@/lib/types";

const SERVICES = [
  ["hasGemini", "Gemini"],
  ["hasCloudflare", "Cloudflare"],
  ["hasSupabase", "Supabase"],
] as const;

/** Header badge saying whether requests will be live or demo, and why. */
export function KeyStatus({ demoMode }: { demoMode: boolean }) {
  const [health, setHealth] = useState<HealthResponse | "unknown" | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/health", { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<HealthResponse>) : Promise.reject(res.status)))
      .then((data) => active && setHealth(data))
      .catch(() => active && setHealth("unknown"));
    return () => {
      active = false;
    };
  }, []);

  let label = "Checking keys…";
  let variant: "default" | "secondary" | "destructive" = "secondary";
  if (demoMode) {
    label = "Demo: switch is on";
  } else if (health === "unknown") {
    label = "Key status unknown";
  } else if (health) {
    const missing = SERVICES.filter(([flag]) => !health[flag]).map(([, name]) => name);
    label = missing.length ? `Demo: missing ${missing.join(", ")}` : "Live keys loaded";
    variant = missing.length ? "destructive" : "default";
  }

  return (
    <Badge role="status" variant={variant} className="h-auto whitespace-normal">
      {label}
    </Badge>
  );
}
