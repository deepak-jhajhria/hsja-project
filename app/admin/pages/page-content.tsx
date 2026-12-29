import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Archive, FileText } from "lucide-react";
import { WebsitePageForm } from "@/components/admin/pages/website-page-form";
import { EditWebsitePageForm } from "@/components/admin/pages/edit-website-page-form";
import { ArchiveWebsitePageButton } from "@/components/admin/pages/archive-website-page-button";
import { Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";

export default async function WebsitePagesPage() {
  const [pages, archivedCount] = await Promise.all([
    prisma.websitePage.findMany({
      where: { isArchived: false },
      orderBy: { createdAt: "desc" },
    }),
    prisma.websitePage.count({ where: { isArchived: true } }),
  ]);

  return (
    <section className="mx-auto w-full max-w-7xl min-w-0 space-y-6">
      <header className="flex min-w-0 flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary"><FileText size={22} /></span>
          <div className="min-w-0">
            <h1 className="hsja-heading">Website pages</h1>
            <p className="mt-1 text-sm text-muted-foreground">Create, review, publish and archive custom HSJA website content.</p>
          </div>
        </div>
        <Link href="/admin/pages/archived" className="hsja-button hsja-button-outline"><Archive size={16} /> Archived pages ({archivedCount})</Link>
      </header>

      <WebsitePageForm />

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-primary">All website pages</h2>
          <span className="text-sm text-muted-foreground">{pages.length} active records</span>
        </div>

        {pages.length ? (
          <div className="grid min-w-0 gap-4 lg:grid-cols-2">
            {pages.map((page) => (
              <Card key={page.id} className="min-w-0">
                <CardHeader className="gap-2">
                  <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                    <CardTitle className="min-w-0 break-words text-base">{page.title}</CardTitle>
                    <Badge variant={page.isPublished ? "success" : "secondary"}>{page.isPublished ? "Published" : "Draft"}</Badge>
                  </div>
                  <p className="break-all text-xs text-muted-foreground">/{page.slug}</p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs text-muted-foreground">Created {page.createdAt.toLocaleDateString("en-IN")}</p>
                  <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                    <EditWebsitePageForm page={page} />
                    <ArchiveWebsitePageButton pageId={page.id} />
                    {page.isPublished ? <Link href={`/${page.slug}`} target="_blank" rel="noopener noreferrer" className="hsja-button hsja-button-outline">View page</Link> : null}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
            <p className="font-semibold text-foreground">No custom pages yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Create a page above. It remains private unless you explicitly publish it.</p>
          </div>
        )}
      </section>
    </section>
  );
}
