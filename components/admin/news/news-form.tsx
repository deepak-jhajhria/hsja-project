"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, FormField, Input, Textarea } from "@/components/ui";
import { Plus, Save, Send } from "lucide-react";

type NewsFormState = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImageUrl: string;
  metaTitle: string;
  metaDescription: string;
};

const emptyForm = (): NewsFormState => ({
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  featuredImageUrl: "",
  metaTitle: "",
  metaDescription: "",
});

export function NewsForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<NewsFormState>(emptyForm);
  const [message, setMessage] = useState("");
  const [succeeded, setSucceeded] = useState(false);

  function update<K extends keyof NewsFormState>(key: K, value: NewsFormState[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function handleTitleChange(value: string) {
    setForm((previous) => ({
      ...previous,
      title: value,
      slug: value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const isPublished = submitter?.value === "publish";
    setLoading(true);
    setMessage("");
    setSucceeded(false);

    try {
      const response = await fetch("/api/news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, isPublished }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Failed to create news.");
      setMessage(result.message || (isPublished ? "News published successfully." : "News saved as draft."));
      setSucceeded(true);
      setForm(emptyForm());
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong while creating news.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <header className="border-b border-border p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <Plus size={20} className="text-primary" />
          <h2 className="font-semibold text-foreground">Create news article</h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">Prepare an article, review its details and choose whether to save a draft or publish.</p>
      </header>

      <form onSubmit={handleSubmit} className="grid min-w-0 gap-4 p-4 sm:p-5">
        <div className="grid min-w-0 gap-4 sm:grid-cols-2">
          <FormField id="news-title" label="News title">
            <Input id="news-title" value={form.title} onChange={(event) => handleTitleChange(event.target.value)} required minLength={3} maxLength={200} placeholder="Enter news title" />
          </FormField>
          <FormField id="news-slug" label="URL slug" description="Use lowercase letters, numbers and hyphens. Example: annual-function-2026">
            <Input id="news-slug" value={form.slug} onChange={(event) => update("slug", event.target.value.toLowerCase().trim().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, ""))} required minLength={3} maxLength={200} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" />
          </FormField>
        </div>

        <FormField id="news-excerpt" label="Short description">
          <Textarea id="news-excerpt" value={form.excerpt} onChange={(event) => update("excerpt", event.target.value)} rows={3} maxLength={1000} placeholder="Write a short news summary…" />
        </FormField>
        <FormField id="news-content" label="Full news content">
          <Textarea id="news-content" value={form.content} onChange={(event) => update("content", event.target.value)} rows={9} required placeholder="Write the complete news article…" />
        </FormField>
        <FormField id="news-image" label="Featured image URL" description="Use an approved, publicly accessible image.">
          <Input id="news-image" type="url" value={form.featuredImageUrl} onChange={(event) => update("featuredImageUrl", event.target.value)} placeholder="https://example.com/image.jpg" />
        </FormField>

        <section className="grid min-w-0 gap-4 border-t border-border pt-4">
          <div>
            <h3 className="font-semibold text-foreground">Search and social preview</h3>
            <p className="mt-1 text-xs text-muted-foreground">Optional metadata used by search engines and social previews.</p>
          </div>
          <FormField id="news-meta-title" label="Meta title">
            <Input id="news-meta-title" value={form.metaTitle} onChange={(event) => update("metaTitle", event.target.value)} maxLength={200} />
          </FormField>
          <FormField id="news-meta-description" label="Meta description">
            <Textarea id="news-meta-description" value={form.metaDescription} onChange={(event) => update("metaDescription", event.target.value)} rows={3} maxLength={500} />
          </FormField>
        </section>

        <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
          <Button type="submit" name="action" value="draft" variant="outline" disabled={loading}>
            <Save size={16} /> {loading ? "Saving…" : "Save as draft"}
          </Button>
          <Button type="submit" name="action" value="publish" disabled={loading}>
            <Send size={16} /> {loading ? "Saving…" : "Publish news"}
          </Button>
        </div>
        {message ? <Alert role={succeeded ? "status" : "alert"} variant={succeeded ? "success" : "destructive"}>{message}</Alert> : null}
      </form>
    </section>
  );
}
