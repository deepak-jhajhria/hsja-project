import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { Newspaper } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { NewsForm } from "@/components/admin/news/news-form";
import { EditNewsForm } from "@/components/admin/news/edit-news-form";
import { EditNewsButton } from "@/components/admin/news/edit-news-button";
import { ArchiveNewsButton } from "@/components/admin/news/archive-news-button";
import { Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";

async function NewsContent() {
  await connection();
  const news = await prisma.news.findMany({
    where: { isArchived: false },
    orderBy: { createdAt: "desc" },
  });

  return (
    <section className="mx-auto w-full max-w-7xl min-w-0 space-y-6">
      <header className="flex min-w-0 items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary"><Newspaper size={22} /></span>
        <div className="min-w-0">
          <h1 className="hsja-heading">News management</h1>
          <p className="mt-1 text-sm text-muted-foreground">Create and manage HSJA news articles and announcements.</p>
        </div>
      </header>

      <NewsForm />

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-primary">All news articles</h2>
          <span className="text-sm text-muted-foreground">{news.length} active records</span>
        </div>

        {news.length ? (
          <div className="grid min-w-0 gap-4 lg:grid-cols-2">
            {news.map((item) => (
              <Card key={item.id} className="min-w-0">
                <CardHeader className="gap-2">
                  <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                    <CardTitle className="min-w-0 break-words text-base">{item.title}</CardTitle>
                    <Badge variant={item.isPublished ? "success" : "secondary"}>{item.isPublished ? "Published" : "Draft"}</Badge>
                  </div>
                  <p className="break-all text-xs text-muted-foreground">/news/{item.slug}</p>
                </CardHeader>
                <CardContent className="space-y-3">
                  {item.excerpt ? <p className="line-clamp-3 break-words text-sm text-muted-foreground">{item.excerpt}</p> : null}
                  <p className="text-xs text-muted-foreground">Created {item.createdAt.toLocaleDateString("en-IN")}</p>
                  <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                    <EditNewsButton><EditNewsForm news={item} /></EditNewsButton>
                    <ArchiveNewsButton id={item.id} />
                    {item.isPublished ? <Link href={`/news/${item.slug}`} target="_blank" rel="noopener noreferrer" className="hsja-button hsja-button-outline">View article</Link> : null}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
            <p className="font-semibold text-foreground">No news articles yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Create a draft or publish your first article above.</p>
          </div>
        )}
      </section>
    </section>
  );
}

export default function NewsPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Loading news management…</p>}>
      <NewsContent />
    </Suspense>
  );
}
