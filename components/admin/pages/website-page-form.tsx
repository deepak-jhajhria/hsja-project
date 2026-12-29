"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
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

type PageFormState = {
  title: string;
  slug: string;
  content: string;
  metaTitle: string;
  metaDescription: string;
  isPublished: boolean;
};

const emptyForm = (): PageFormState => ({
  title: "",
  slug: "",
  content: "",
  metaTitle: "",
  metaDescription: "",
  isPublished: false,
});

export function WebsitePageForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [succeeded, setSucceeded] = useState(false);
  const [form, setForm] = useState<PageFormState>(emptyForm);

  function update<K extends keyof PageFormState>(key: K, value: PageFormState[K]) {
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
    setLoading(true);
    setMessage("");
    setSucceeded(false);
    try {
      const response = await fetch("/api/website-pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to create page.");
      setMessage(result.message || "Website page created successfully.");
      setSucceeded(true);
      setForm(emptyForm());
      setOpen(false);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to create website page.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-foreground">Manage website content</h2>
          <p className="text-sm text-muted-foreground">Create a custom public page or save it privately as a draft.</p>
        </div>
        <Button type="button" onClick={() => { setMessage(""); setOpen(true); }}>
          <Plus size={16} /> Add page
        </Button>
      </div>
      {message ? <Alert role={succeeded ? "status" : "alert"} variant={succeeded ? "success" : "destructive"}>{message}</Alert> : null}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create website page</DialogTitle>
            <DialogDescription>Page slugs must be unique and cannot use reserved application routes.</DialogDescription>
          </DialogHeader>
          <form id="website-page-create-form" onSubmit={handleSubmit} className="grid min-w-0 gap-4">
            <div className="grid min-w-0 gap-4 sm:grid-cols-2">
              <FormField id="website-page-title" label="Page title">
                <Input id="website-page-title" value={form.title} onChange={(event) => handleTitleChange(event.target.value)} required minLength={2} maxLength={200} />
              </FormField>
              <FormField id="website-page-slug" label="Page slug" description="Lowercase letters, numbers and hyphens only.">
                <Input id="website-page-slug" value={form.slug} onChange={(event) => update("slug", event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} required minLength={2} maxLength={150} pattern="[a-z0-9-]+" />
              </FormField>
            </div>
            <FormField id="website-page-content" label="Page content">
              <Textarea id="website-page-content" value={form.content} onChange={(event) => update("content", event.target.value)} required maxLength={500000} rows={9} />
            </FormField>
            <FormField id="website-page-meta-title" label="SEO meta title">
              <Input id="website-page-meta-title" value={form.metaTitle} onChange={(event) => update("metaTitle", event.target.value)} maxLength={200} />
            </FormField>
            <FormField id="website-page-meta-description" label="SEO meta description">
              <Textarea id="website-page-meta-description" value={form.metaDescription} onChange={(event) => update("metaDescription", event.target.value)} maxLength={500} rows={3} />
            </FormField>
            <label className="flex items-start gap-2 text-sm">
              <Input type="checkbox" checked={form.isPublished} onChange={(event) => update("isPublished", event.target.checked)} className="mt-0.5 size-4 h-4 w-4 shrink-0 accent-primary" />
              <span>Publish page immediately after creation</span>
            </label>
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={loading}>Cancel</Button>
            <Button type="submit" form="website-page-create-form" disabled={loading}>{loading ? "Creating…" : "Create page"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
