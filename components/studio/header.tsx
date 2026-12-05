import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { KeyStatus } from "./key-status";

interface HeaderProps {
  demoMode: boolean;
  onDemoModeChange: (value: boolean) => void;
}

export function Header({ demoMode, onDemoModeChange }: HeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b bg-background px-4 py-3 sm:px-6">
      <div className="flex items-center gap-3">
        <Link
          href="/"
          aria-label="Back to home"
          className="flex items-center gap-1 rounded-md text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ArrowLeft className="size-4" />
          <span className="hidden sm:inline">Home</span>
        </Link>
        <BrandMark className="size-7" />
        <h1 className="text-lg font-semibold tracking-tight whitespace-nowrap">RoomCraft AI</h1>
        <KeyStatus demoMode={demoMode} />
      </div>
      <div className="flex items-center gap-2">
        <Label htmlFor="demo-mode" className="text-muted-foreground">
          Demo Fallback Mode
        </Label>
        <Switch id="demo-mode" checked={demoMode} onCheckedChange={onDemoModeChange} />
      </div>
    </header>
  );
}
