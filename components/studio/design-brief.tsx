import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Design } from "@/lib/history";

export function DesignBrief({ design }: { design: Design }) {
  const a = design.anchors;
  const rows: [string, string][] = a
    ? [
        ["Room type", a.roomType],
        ["Windows", a.windows],
        ["Doors", a.doors],
        ["Ceiling", a.ceiling],
        ["Floor layout", a.floorLayout],
        ["Furniture", a.furniture.join("; ")],
      ]
    : [];

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {a && (
        <Card>
          <CardHeader>
            <CardTitle>Structural anchors</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-2 text-sm">
              {rows.map(([term, value]) => (
                <div key={term}>
                  <dt className="text-xs text-muted-foreground">{term}</dt>
                  <dd>{value || "None noted"}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <CardTitle>
            {design.kind === "customized" ? "Applied edit prompt" : "Synthesized prompt"}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm leading-relaxed">{design.prompt}</CardContent>
      </Card>
    </div>
  );
}
