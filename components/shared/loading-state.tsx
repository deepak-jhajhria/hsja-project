export function LoadingState({
  label = "Loading...",
  rows = 3,
}: {
  label?: string;
  rows?: number;
}) {
  return (
    <div role="status" aria-live="polite" aria-label={label} className="w-full space-y-3">
      <span className="sr-only">{label}</span>
      {Array.from({ length: Math.max(1, Math.min(rows, 8)) }, (_, index) => (
        <div key={index} className="h-12 animate-pulse rounded-lg bg-muted" />
      ))}
    </div>
  );
}
