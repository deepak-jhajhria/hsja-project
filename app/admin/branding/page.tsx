import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOrganizationRole } from "@/lib/auth/permissions";
import { ActionForm } from "@/components/portal/action-form";
import { FormField } from "@/components/ui";

async function Content() {
  await connection();
  const { organizationId } = await requireOrganizationRole(["SUPER_ADMIN"]);
  const [organisation, images] = await Promise.all([
    prisma.organization.findUniqueOrThrow({ where: { id: organizationId }, select: { websiteLogoId: true } }),
    prisma.mediaAsset.findMany({
      where: { organizationId, status: "PUBLISHED" },
      select: { id: true, fileName: true, altText: true },
      orderBy: { createdAt: "desc" },
      take: 500,
    }),
  ]);

  return (
    <section className="mx-auto w-full max-w-3xl min-w-0 space-y-4">
      <header className="space-y-2">
        <h1 className="hsja-heading">Website branding</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Select the approved organisation logo from the published media library. If the asset is archived, the website returns to the built-in HSJA symbol. The colour palette and typography are intentionally unchanged.
        </p>
      </header>
      <Link href="/admin/media" className="hsja-button hsja-button-outline">Open media library</Link>
      <ActionForm endpoint="/api/admin/branding" label="Save logo" className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <FormField id="website-logo" label="Public logo">
          <select id="website-logo" name="logoId" defaultValue={images.some((image) => image.id === organisation.websiteLogoId) ? organisation.websiteLogoId || "" : ""} className="h-10 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-sm">
            <option value="">Default HSJA symbol</option>
            {images.map((image) => <option key={image.id} value={image.id}>{image.fileName} · {image.altText}</option>)}
          </select>
        </FormField>
      </ActionForm>
    </section>
  );
}

export default function Page() {
  return <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Loading branding…</p>}><Content /></Suspense>;
}
