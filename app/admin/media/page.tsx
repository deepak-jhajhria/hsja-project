import { Suspense } from "react";
import { connection } from "next/server";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { requireOrganizationRole } from "@/lib/auth/permissions";
import { MediaUpload } from "@/components/admin/media-upload";
import { ActionForm } from "@/components/portal/action-form";
import { Badge, FormField, Input, SelectField } from "@/components/ui";

async function Content() {
  await connection();
  const permissions = await requireOrganizationRole(["SUPER_ADMIN", "CENTRAL_ADMIN"], "WEBSITE");
  const media = await prisma.mediaAsset.findMany({
    where: { organizationId: permissions.organizationId },
    select: { id: true, fileName: true, altText: true, sizeBytes: true, status: true },
    orderBy: { createdAt: "desc" },
    take: 500,
  });

  return (
    <section className="mx-auto w-full max-w-7xl min-w-0 space-y-5">
      <header className="space-y-2">
        <h1 className="hsja-heading">Website media library</h1>
        <p className="max-w-4xl text-sm leading-relaxed text-muted-foreground">
          Store approved public images only. Never upload student documents or private records here. Published images can be used in homepage, news, course or gallery image URL fields. Archiving an image disables its public URL. Storage limit: 500 images and 100 MB per organisation.
        </p>
      </header>

      <MediaUpload />

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-primary">Stored media</h2>
          <span className="text-sm text-muted-foreground">{media.length} / 500 assets</span>
        </div>
        {media.length ? (
          <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {media.map((item) => (
              <article className="hsja-card min-w-0 space-y-3 overflow-hidden p-4" key={item.id}>
                <div className="relative aspect-video overflow-hidden rounded-xl bg-muted">
                  <Image src={`/api/admin/media/${item.id}`} alt={item.altText} fill unoptimized className="object-contain" />
                </div>
                <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                  <h3 className="min-w-0 break-all text-sm font-semibold">{item.fileName}</h3>
                  <Badge variant={item.status === "PUBLISHED" ? "success" : item.status === "ARCHIVED" ? "outline" : "secondary"}>{item.status}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{Math.ceil(item.sizeBytes / 1024)} KB</p>

                {item.status === "PUBLISHED" ? (
                  <FormField id={`media-url-${item.id}`} label="Public image URL" description="Copy this path into an approved content editor.">
                    <Input id={`media-url-${item.id}`} readOnly value={`/api/media/${item.id}`} onFocus={(event) => event.currentTarget.select()} />
                  </FormField>
                ) : null}

                <ActionForm endpoint="/api/admin/media" method="PATCH" key={item.id + item.status + item.altText} label="Save media settings" className="border-t border-border pt-3">
                  <input type="hidden" name="id" value={item.id} />
                  <FormField id={`media-alt-${item.id}`} label="Alt text">
                    <Input id={`media-alt-${item.id}`} name="altText" defaultValue={item.altText} required minLength={3} maxLength={200} />
                  </FormField>
                  <SelectField
                    id={`media-status-${item.id}`}
                    name="status"
                    label="Visibility"
                    defaultValue={item.status}
                    options={[
                      { value: "DRAFT", label: "Draft (private)" },
                      { value: "PUBLISHED", label: "Published (public)" },
                      { value: "ARCHIVED", label: "Archived (private)" },
                    ]}
                  />
                </ActionForm>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
            <p className="font-semibold">No uploaded images yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Upload an approved JPG or PNG image above. It will be saved as a private draft.</p>
          </div>
        )}
      </section>
    </section>
  );
}

export default function Page() {
  return <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Loading media library…</p>}><Content /></Suspense>;
}
