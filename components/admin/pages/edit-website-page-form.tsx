"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import {
  Alert,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  FormField,
  Input,
  Textarea,
} from "@/components/ui";

type WebsitePage = {
  id: string;
  title: string;
  slug: string;
  content: string;
  metaTitle: string | null;
  metaDescription: string | null;
  isPublished: boolean;
};

export function EditWebsitePageForm({ page }: { page: WebsitePage }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [succeeded, setSucceeded] = useState(false);
  const [form, setForm] = useState({
    title: page.title,
    slug: page.slug,
    content: page.content,
    metaTitle: page.metaTitle || "",
    metaDescription: page.metaDescription || "",
    isPublished: page.isPublished,
  });

  function handleTitleChange(value: string) {
    setForm((previous) => ({
      ...previous,
      title: value,
      slug: value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setSucceeded(false);
    try {
      const response = await fetch(`/api/website-pages/${page.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to update page.");
      setMessage(result.message || "Website page updated successfully.");
      setSucceeded(true);
      setOpen(false);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button type="button" variant="outline" size="sm" onClick={() => { setMessage(""); setOpen(true); }}>
        <Pencil size={15} /> Edit
      </Button>
      {message ? <Alert role={succeeded ? "status" : "alert"} variant={succeeded ? "success" : "destructive"}>{message}</Alert> : null}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit website page</DialogTitle>
            <DialogDescription>Changes to published pages are reflected on the public website after saving.</DialogDescription>
          </DialogHeader>
          <form id={`website-page-edit-form-${page.id}`} onSubmit={handleSubmit} className="grid min-w-0 gap-4">
            <div className="grid min-w-0 gap-4 sm:grid-cols-2">
              <FormField id={`website-page-edit-title-${page.id}`} label="Page title">
                <Input id={`website-page-edit-title-${page.id}`} value={form.title} onChange={(event) => handleTitleChange(event.target.value)} required minLength={2} maxLength={200} />
              </FormField>
              <FormField id={`website-page-edit-slug-${page.id}`} label="Page slug">
                <Input id={`website-page-edit-slug-${page.id}`} value={form.slug} onChange={(event) => setForm((previous) => ({ ...previous, slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") }))} required minLength={2} maxLength={150} pattern="[a-z0-9-]+" />
              </FormField>
            </div>
            <FormField id={`website-page-edit-content-${page.id}`} label="Page content">
              <Textarea id={`website-page-edit-content-${page.id}`} value={form.content} onChange={(event) => setForm((previous) => ({ ...previous, content: event.target.value }))} required maxLength={500000} rows={9} />
            </FormField>
            <FormField id={`website-page-edit-meta-title-${page.id}`} label="SEO meta title">
              <Input id={`website-page-edit-meta-title-${page.id}`} value={form.metaTitle} onChange={(event) => setForm((previous) => ({ ...previous, metaTitle: event.target.value }))} maxLength={200} />
            </FormField>
            <FormField id={`website-page-edit-meta-description-${page.id}`} label="SEO meta description">
              <Textarea id={`website-page-edit-meta-description-${page.id}`} value={form.metaDescription} onChange={(event) => setForm((previous) => ({ ...previous, metaDescription: event.target.value }))} maxLength={500} rows={3} />
            </FormField>
            <label className="flex items-start gap-2 text-sm">
              <Input type="checkbox" checked={form.isPublished} onChange={(event) => setForm((previous) => ({ ...previous, isPublished: event.target.checked }))} className="mt-0.5 size-4 h-4 w-4 shrink-0 accent-primary" />
              <span>Published on the public website</span>
            </label>
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={loading}>Cancel</Button>
            <Button type="submit" form={`website-page-edit-form-${page.id}`} disabled={loading}>{loading ? "Saving…" : "Save changes"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
