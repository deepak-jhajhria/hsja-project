export type Step = { id: string; label: string; description?: string };

export function Stepper({
  steps,
  currentStep,
  className = "",
}: {
  steps: Step[];
  currentStep: number;
  className?: string;
}) {
  return (
    <nav aria-label="Form progress" className={className}>
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => {
          const complete = index < currentStep;
          const current = index === currentStep;
          return (
            <li key={step.id} aria-current={current ? "step" : undefined} className="flex min-w-0 items-start gap-3">
              <span className={`flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold ${complete ? "border-primary bg-primary text-primary-foreground" : current ? "border-primary text-primary" : "border-border text-muted-foreground"}`}>
                {complete ? "✓" : index + 1}
              </span>
              <span className="grid min-w-0 gap-0.5">
                <span className={`text-sm font-medium ${current ? "text-foreground" : "text-muted-foreground"}`}>{step.label}</span>
                {step.description ? <span className="text-xs text-muted-foreground">{step.description}</span> : null}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
