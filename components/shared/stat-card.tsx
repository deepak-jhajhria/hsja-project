import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function StatCard({
  label,
  value,
  description,
  icon,
}: {
  label: string;
  value: ReactNode;
  description?: string;
  icon?: ReactNode;
}) {
  return (
    <Card className="hsja-shared-stat-card gap-3">
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <CardTitle className="text-muted-foreground">{label}</CardTitle>
        {icon ? <span className="text-muted-foreground">{icon}</span> : null}
      </CardHeader>
      <CardContent className="space-y-1">
        <div className="text-2xl font-semibold tracking-tight tabular-nums">{value}</div>
        {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
      </CardContent>
    </Card>
  );
}
