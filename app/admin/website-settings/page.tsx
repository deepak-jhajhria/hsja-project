import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOrganizationRole } from "@/lib/auth/permissions";
import { ActionForm } from "@/components/portal/action-form";
import { linkLines, publicPaths, readPresentation } from "@/lib/website-presentation";
import { FormField, Textarea } from "@/components/ui";

async function Content() {
  await connection();
  const permissions = await requireOrganizationRole(["SUPER_ADMIN", "CENTRAL_ADMIN"], "WEBSITE");
  const organisation = await prisma.organization.findUniqueOrThrow({
    where: { id: permissions.organizationId },
    select: { websitePresentation: true },
  });
  const presentation = readPresentation(organisation.websitePresentation);

  return (
    <section className="mx-auto w-full max-w-5xl min-w-0 space-y-5">
      <header className="space-y-2">
        <h1 className="hsja-heading">Website navigation & footer</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Manage public navigation labels and order without editing source code. Changes are public after saving. Portal login and policy links remain fixed for safe access. Enter one link per line as Label | /path.
        </p>
      </header>

      <ActionForm key={JSON.stringify(presentation)} endpoint="/api/admin/website-settings" label="Save public presentation" className="grid min-w-0 gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
        <input type="hidden" name="action" value="save" />
        <FormField id="website-navigation" label="Header links (up to 8, Home required)" description="One entry per line: Label | /path">
          <Textarea id="website-navigation" name="navigation" defaultValue={linkLines(presentation.navigation)} rows={8} required />
        </FormField>
        <FormField id="website-tagline" label="Footer tagline">
          <Textarea id="website-tagline" name="tagline" defaultValue={presentation.tagline} required maxLength={300} rows={3} />
        </FormField>
        {[0, 1, 2].map((index) => (
          <section key={index} className="grid min-w-0 gap-3 border-t border-border pt-4">
            <h2 className="font-semibold text-foreground">Footer group {index + 1}</h2>
            <FormField id={`website-footer-title-${index + 1}`} label="Group heading">
              <input id={`website-footer-title-${index + 1}`} name={`footerTitle${index + 1}`} defaultValue={presentation.footer[index]?.title || ""} maxLength={40} className="h-10 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-sm" />
            </FormField>
            <FormField id={`website-footer-links-${index + 1}`} label="Footer links" description="One entry per line: Label | /path">
              <Textarea id={`website-footer-links-${index + 1}`} name={`footerLinks${index + 1}`} defaultValue={linkLines(presentation.footer[index]?.links || [])} rows={5} />
            </FormField>
          </section>
        ))}
      </ActionForm>

      <details className="rounded-2xl border border-border bg-card p-4">
        <summary className="cursor-pointer font-semibold">Allowed public routes</summary>
        <p className="mt-3 break-words text-sm leading-relaxed text-muted-foreground">{publicPaths.join(" · ")}</p>
      </details>

      <ActionForm endpoint="/api/admin/website-settings" label="Restore default navigation & footer" className="rounded-2xl border border-border bg-card p-4">
        <input name="action" type="hidden" value="reset" />
        <p className="text-sm text-muted-foreground">Restore built-in navigation labels, order and footer tagline.</p>
      </ActionForm>
    </section>
  );
}

export default function Page() {
  return <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Loading website settings…</p>}><Content /></Suspense>;
}
