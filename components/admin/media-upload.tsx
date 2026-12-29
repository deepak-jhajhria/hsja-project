"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, FormField, Input } from "@/components/ui";

export function MediaUpload() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [succeeded, setSucceeded] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setMessage("");
    setSucceeded(false);
    try {
      const response = await fetch("/api/admin/media", {
        method: "POST",
        body: new FormData(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Upload failed.");
      form.reset();
      setMessage("Image saved as a private draft. Review and publish it from the media library.");
      setSucceeded(true);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="grid min-w-0 gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5" onSubmit={submit}>
      <div>
        <h2 className="font-bold text-primary">Upload approved website image</h2>
        <p className="mt-1 text-sm text-muted-foreground">JPG or PNG, maximum 1 MB. New uploads are private drafts until reviewed.</p>
      </div>
      <FormField id="media-file" label="Image file">
        <Input id="media-file" type="file" name="file" accept="image/jpeg,image/png" required />
      </FormField>
      <FormField id="media-alt-text" label="Descriptive alt text" description="Describe the meaningful content of the image for visitors using assistive technology.">
        <Input id="media-alt-text" name="altText" required minLength={3} maxLength={200} />
      </FormField>
      <label className="flex min-w-0 items-start gap-2 text-sm leading-relaxed">
        <Input className="mt-0.5 size-4 h-4 w-4 shrink-0 accent-primary" type="checkbox" name="approved" value="yes" required />
        <span>I have permission to publish this image and have removed private information and metadata.</span>
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={busy}>{busy ? "Uploading…" : "Upload draft"}</Button>
        {message ? <Alert role={succeeded ? "status" : "alert"} variant={succeeded ? "success" : "destructive"} className="min-w-0 flex-1">{message}</Alert> : null}
      </div>
    </form>
  );
}
