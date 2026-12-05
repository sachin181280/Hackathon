import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface HeaderProps {
  demoMode: boolean;
  onDemoModeChange: (value: boolean) => void;
}

export function Header({ demoMode, onDemoModeChange }: HeaderProps) {
  return (
    <header className="flex items-center justify-between gap-4 border-b bg-background px-4 py-3 sm:px-6">
      <div className="flex items-center gap-3">
        <h1 className="text-lg font-semibold tracking-tight">RoomCraft AI</h1>
        <Badge variant="secondary" className="hidden sm:inline-flex">
          Studio
        </Badge>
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
