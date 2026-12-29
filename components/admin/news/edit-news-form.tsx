"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, FormField, Input, Textarea } from "@/components/ui";

type NewsData = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featuredImageUrl: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  isPublished: boolean;
};

export function EditNewsForm({ news }: { news: NewsData }) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: news.title,
    slug: news.slug,
    excerpt: news.excerpt || "",
    content: news.content,
    featuredImageUrl: news.featuredImageUrl || "",
    metaTitle: news.metaTitle || "",
    metaDescription: news.metaDescription || "",
    isPublished: news.isPublished,
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [succeeded, setSucceeded] = useState(false);

  function handleChange(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "title" ? {
        slug: value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      } : {}),
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setSucceeded(false);
    try {
      const response = await fetch(`/api/news/${news.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Failed to update news.");
      setMessage(result.message || "News updated successfully.");
      setSucceeded(true);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid min-w-0 gap-4">
      <div className="grid min-w-0 gap-4 sm:grid-cols-2">
        <FormField id={`news-edit-title-${news.id}`} label="News title">
          <Input id={`news-edit-title-${news.id}`} name="title" value={formData.title} onChange={handleChange} required minLength={3} maxLength={200} />
        </FormField>
        <FormField id={`news-edit-slug-${news.id}`} label="URL slug">
          <Input id={`news-edit-slug-${news.id}`} name="slug" value={formData.slug} onChange={handleChange} required minLength={3} maxLength={200} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" />
        </FormField>
      </div>
      <FormField id={`news-edit-excerpt-${news.id}`} label="Short description">
        <Textarea id={`news-edit-excerpt-${news.id}`} name="excerpt" value={formData.excerpt} onChange={handleChange} maxLength={1000} rows={3} />
      </FormField>
      <FormField id={`news-edit-content-${news.id}`} label="Full news content">
        <Textarea id={`news-edit-content-${news.id}`} name="content" value={formData.content} onChange={handleChange} required rows={8} />
      </FormField>
      <FormField id={`news-edit-image-${news.id}`} label="Featured image URL">
        <Input id={`news-edit-image-${news.id}`} name="featuredImageUrl" type="url" value={formData.featuredImageUrl} onChange={handleChange} />
      </FormField>
      <FormField id={`news-edit-meta-title-${news.id}`} label="Meta title">
        <Input id={`news-edit-meta-title-${news.id}`} name="metaTitle" value={formData.metaTitle} onChange={handleChange} maxLength={200} />
      </FormField>
      <FormField id={`news-edit-meta-description-${news.id}`} label="Meta description">
        <Textarea id={`news-edit-meta-description-${news.id}`} name="metaDescription" value={formData.metaDescription} onChange={handleChange} maxLength={500} rows={3} />
      </FormField>
      <label className="flex items-start gap-2 text-sm">
        <Input type="checkbox" checked={formData.isPublished} onChange={(event) => setFormData((previous) => ({ ...previous, isPublished: event.target.checked }))} className="mt-0.5 size-4 h-4 w-4 shrink-0 accent-primary" />
        <span>Published on the public website</span>
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={loading}>{loading ? "Saving…" : "Save changes"}</Button>
        {message ? <Alert role={succeeded ? "status" : "alert"} variant={succeeded ? "success" : "destructive"} className="min-w-0 flex-1">{message}</Alert> : null}
      </div>
    </form>
  );
}
