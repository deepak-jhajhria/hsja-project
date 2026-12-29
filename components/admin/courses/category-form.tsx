"use client";

import { useState, type FormEvent } from "react";
import { Alert, Button, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, FormField, Input } from "@/components/ui";

export function CategoryForm() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function handleNameChange(value: string) {
    setName(value);
    setSlug(value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/course-categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Category creation failed.");
      setName("");
      setSlug("");
      setOpen(false);
      window.location.reload();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button type="button" variant="outline" onClick={() => setMessage("")}>Add category</Button>} />
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>Create course category</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <FormField id="category-name" label="Category name">
            <Input id="category-name" required minLength={2} maxLength={100} placeholder="Category name" value={name} onChange={(event) => handleNameChange(event.target.value)} />
          </FormField>
          <FormField id="category-slug" label="Category slug" description="Slug is generated automatically. You can edit it if needed.">
            <Input id="category-slug" required minLength={2} maxLength={100} pattern="[a-z0-9-]+" placeholder="category-slug" value={slug} onChange={(event) => setSlug(event.target.value)} />
          </FormField>
          {message ? <Alert variant="destructive" role="alert">{message}</Alert> : null}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={loading} onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Saving…" : "Save category"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
