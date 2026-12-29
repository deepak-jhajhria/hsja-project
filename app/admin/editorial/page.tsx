import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { requireOrganizationRole } from "@/lib/auth/permissions";
import { prisma } from "@/lib/prisma";
import { getPublicOrganizationId } from "@/lib/public-organization";
import { editorialKeys, editorialPath, isEditorialKey, readEditorial, type EditorialCopy } from "@/lib/editorial-policy";
import { editorialBaseline } from "@/lib/editorial-server";
import { ActionForm } from "@/components/portal/action-form";
import { Button, FormField, Input, SelectField, Textarea } from "@/components/ui";

const endpoint = "/api/admin/editorial";

function Preview({ copy, label, lang }: { copy: EditorialCopy; label: string; lang: string }) {
  return (
    <article className="hsja-card min-w-0 overflow-hidden">
      <h2 className="border-b border-border p-3 font-bold">{label}</h2>
      <div lang={lang} className="break-words bg-primary p-5 text-white">
        <h3 className="break-words text-2xl font-bold">{copy.title}</h3>
        <p className="mt-3 whitespace-pre-wrap break-words leading-7">{copy.body}</p>
      </div>
      <div className="space-y-1 break-words p-4">
        <p className="text-xs text-muted-foreground">Search / social preview (approximate)</p>
        <p className="break-words font-semibold text-primary">{copy.seoTitle}</p>
        <p className="break-words text-sm">{copy.seoDescription}</p>
      </div>
    </article>
  );
}

async function Content({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await connection();
  const permissions = await requireOrganizationRole(["SUPER_ADMIN", "CENTRAL_ADMIN"], "WEBSITE");
  const query = await searchParams;
  const key = typeof query.page === "string" && isEditorialKey(query.page) ? query.page : "home";

  const [organisation, publicId, legacyHero] = await Promise.all([
    prisma.organization.findUniqueOrThrow({
      where: { id: permissions.organizationId },
      select: { websiteEditorial: true, hindiContent: true },
    }),
    getPublicOrganizationId(),
    key === "home" ? prisma.workspaceRecord.findFirst({
      where: {
        organizationId: permissions.organizationId,
        kind: "WEBSITE_SECTION",
        status: "PUBLISHED",
        targetPage: "home-hero",
        branchId: null,
        batchId: null,
      },
      orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
      select: { title: true, body: true },
    }) : null,
  ]);

  const entries = readEditorial(organisation.websiteEditorial);
  const entry = entries[key];
  const revision = entry?.revision ?? 0;
  const baseline = editorialBaseline(key, organisation.hindiContent)!;
  const current = entry?.published ?? (legacyHero ? { ...baseline, ...legacyHero } : baseline);
  const edit = entry?.draft ?? current;
  const lang = key.startsWith("hi-") ? "hi" : "en";
  const path = editorialPath(key)!;

  return (
    <section className="mx-auto w-full max-w-7xl min-w-0 space-y-5">
      <header className="space-y-2">
        <h1 className="hsja-heading">Website editorial centre</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Edit the heading, introduction and search/social text for {editorialKeys.length} public page variants. Save a private draft, review the preview, then explicitly publish. Existing page sections, forms, approved disclosures and navigation remain separate.
        </p>
      </header>

      {publicId !== permissions.organizationId ? (
        <p className="hsja-card rounded-xl p-4 text-sm font-semibold">This organisation is not the configured public website. Publishing here will not change the current public site.</p>
      ) : null}

      <nav className="flex flex-wrap gap-2" aria-label="Website administration">
        <Link className="hsja-button hsja-button-outline" href="/admin/homepage-layout">Homepage layout</Link>
        <Link className="hsja-button hsja-button-outline" href="/admin/website-settings">Header and footer</Link>
        <Link className="hsja-button hsja-button-outline" href="/admin/media">Media</Link>
        <Link className="hsja-button hsja-button-outline" href="/admin/workspace">Page sections and events</Link>
        <Link className="hsja-button hsja-button-outline" href="/admin/pages">Custom pages</Link>
        <Link className="hsja-button hsja-button-outline" href="/admin/news">News</Link>
      </nav>

      <form method="get" className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <SelectField
            id="editorial-page"
            name="page"
            label="Page and language"
            defaultValue={key}
            options={editorialKeys.map((item) => ({
              value: item,
              label: `${editorialPath(item)}${entries[item]?.draft ? " · Draft" : ""}${entries[item]?.published ? " · Published override" : ""}`,
            }))}
          />
        </div>
        <Button type="submit" variant="outline">Open editor</Button>
      </form>

      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-bold">{path} · Revision {revision}</h2>
        <Link prefetch={false} href={path} className="text-sm font-semibold text-primary underline underline-offset-4">Open public page</Link>
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Publication overrides the older Hindi intro editor or English homepage hero text for this page only. Restoring removes the override and exposes the previous source. No automatic translation. Do not publish private identifiers, unverified impact, fee, tax, grant or legal claims.
      </p>

      <div className="grid min-w-0 gap-4 xl:grid-cols-2">
        <Preview copy={current} label="Currently public intro" lang={lang} />
        {entry?.draft ? (
          <Preview copy={entry.draft} label="Saved private draft preview" lang={lang} />
        ) : (
          <article className="hsja-card p-5">
            <h2 className="font-bold">No saved draft</h2>
            <p className="mt-2 text-sm text-muted-foreground">The public copy stays unchanged until a draft is published.</p>
          </article>
        )}
      </div>

      <ActionForm key={`${key}:${revision}:save`} endpoint={endpoint} label="Save private draft" className="grid min-w-0 gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <input type="hidden" name="key" value={key} />
        <input type="hidden" name="revision" value={revision} />
        <input type="hidden" name="action" value="save" />
        <FormField id="editorial-title" label="Heading (150 characters)">
          <Input id="editorial-title" name="title" defaultValue={edit.title} maxLength={150} minLength={2} required />
        </FormField>
        <FormField id="editorial-body" label="Introduction (2,000 characters)">
          <Textarea id="editorial-body" name="body" rows={5} defaultValue={edit.body} maxLength={2000} minLength={5} required />
        </FormField>
        <FormField id="editorial-seo-title" label="SEO / social title (100 characters)">
          <Input id="editorial-seo-title" name="seoTitle" defaultValue={edit.seoTitle} maxLength={100} minLength={2} required />
        </FormField>
        <FormField id="editorial-seo-description" label="SEO / social description (320 characters)">
          <Textarea id="editorial-seo-description" name="seoDescription" defaultValue={edit.seoDescription} rows={3} maxLength={320} minLength={5} required />
        </FormField>
      </ActionForm>

      <div className="grid min-w-0 gap-4 lg:grid-cols-3">
        {(["publish", "discard", "restore"] as const)
          .filter((action) => action === "restore" ? entry?.published : entry?.draft)
          .map((action) => (
            <ActionForm
              key={`${key}:${revision}:${action}`}
              endpoint={endpoint}
              label={action === "publish" ? "Publish saved draft" : action === "discard" ? "Discard draft" : "Restore previous source"}
              className="min-w-0 rounded-2xl border border-border bg-card p-4"
            >
              <input type="hidden" name="key" value={key} />
              <input type="hidden" name="revision" value={revision} />
              <input type="hidden" name="action" value={action} />
              <label className="flex min-w-0 items-start gap-2 text-sm leading-relaxed">
                <Input type="checkbox" name="confirm" value="yes" required className="mt-0.5 size-4 h-4 w-4 shrink-0 accent-primary" />
                <span>{action === "publish" ? "I reviewed the saved draft and approve public publication." : action === "discard" ? "Discard the saved draft only." : "Remove the published override. Keep any private draft."}</span>
              </label>
            </ActionForm>
          ))}
      </div>
    </section>
  );
}

export default function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  return <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Loading editorial centre…</p>}><Content searchParams={searchParams} /></Suspense>;
}
