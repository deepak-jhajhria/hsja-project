import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ErrorState({
  title = "Something went wrong",
  description = "Please try again. If the problem continues, contact support.",
  onRetry,
  action,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  action?: ReactNode;
}) {
  return (
    <section role="alert" className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-xl border border-destructive/20 bg-destructive/5 p-6 text-center">
      <AlertCircle aria-hidden="true" className="size-6 text-destructive" />
      <h2 className="text-sm font-semibold">{title}</h2>
      <p className="max-w-lg text-sm text-muted-foreground">{description}</p>
      {action ?? (onRetry ? <Button type="button" variant="outline" onClick={onRetry}>Try again</Button> : null)}
    </section>
  );
}
