export type ValidationIssue = { field: string; label: string; message: string };

export function ValidationSummary({
  issues,
  title = "Please correct the following fields",
}: {
  issues: ValidationIssue[];
  title?: string;
}) {
  if (issues.length === 0) return null;

  return (
    <section role="alert" aria-labelledby="validation-summary-title" className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm">
      <h2 id="validation-summary-title" className="font-semibold text-destructive">{title}</h2>
      <ul className="mt-2 list-inside list-disc space-y-1 text-foreground">
        {issues.map((issue) => (
          <li key={issue.field}>
            <a className="font-medium underline underline-offset-2" href={`#${encodeURIComponent(issue.field)}`}>
              {issue.label}
            </a>
            <span>: {issue.message}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
