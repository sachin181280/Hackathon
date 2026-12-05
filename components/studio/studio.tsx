"use client";

import { Canvas } from "./canvas";
import { Header } from "./header";
import { Sidebar } from "./sidebar";
import { useStudio } from "./use-studio";

export function Studio() {
  const studio = useStudio();

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <Header demoMode={studio.demoMode} onDemoModeChange={studio.setDemoMode} />
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <Sidebar studio={studio} />
        <Canvas studio={studio} />
      </div>
    </div>
  );
}
