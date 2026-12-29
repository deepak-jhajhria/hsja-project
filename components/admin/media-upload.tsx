"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, FormField, Input } from "@/components/ui";
import { FileUploader } from "@/components/shared/file-uploader";

type UploadResponse = {
  message?: string;
  success?: boolean;
  id?: string;
};

const UPLOAD_TIMEOUT_MS = 60_000;

export function MediaUpload() {
  const router = useRouter();
  const requestRef = useRef<XMLHttpRequest | null>(null);
  const mountedRef = useRef(true);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [succeeded, setSucceeded] = useState(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestRef.current?.abort();
      requestRef.current = null;
    };
  }, []);

  function upload(formData: FormData): Promise<UploadResponse> {
    return new Promise((resolve, reject) => {
      const request = new XMLHttpRequest();
      requestRef.current = request;
      request.open("POST", "/api/admin/media");
      request.responseType = "json";
      request.timeout = UPLOAD_TIMEOUT_MS;

      request.upload.addEventListener("progress", (event) => {
        if (mountedRef.current && event.lengthComputable && event.total > 0) {
          setProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
        }
      });
      request.addEventListener("load", () => {
        const result = (request.response ?? {}) as UploadResponse;
        if (
          request.status >= 200 &&
          request.status < 300 &&
          result.success === true &&
          typeof result.id === "string" &&
          result.id.length > 0
        ) {
          resolve(result);
        } else {
          reject(new Error(result.message || "The server did not confirm that the image was saved."));
        }
      });
      request.addEventListener("error", () => reject(new Error("Network error. Check your connection and try again.")));
      request.addEventListener("abort", () => reject(new Error("Upload cancelled.")));
      request.addEventListener("timeout", () => reject(new Error("Upload timed out. Check your connection and try again.")));
      request.send(formData);
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requestRef.current) return;
    if (!file) {
      setMessage("Choose a JPG or PNG image before uploading.");
      setSucceeded(false);
      return;
    }

    const form = event.currentTarget;
    setBusy(true);
    setProgress(0);
    setMessage("");
    setSucceeded(false);

    try {
      const formData = new FormData(form);
      formData.append("file", file);
      await upload(formData);
      if (!mountedRef.current) return;
      form.reset();
      setFile(null);
      setProgress(100);
      setMessage("Image saved as a private draft. Review and publish it from the media library.");
      setSucceeded(true);
      router.refresh();
    } catch (error) {
      if (mountedRef.current) {
        setMessage(error instanceof Error ? error.message : "Upload failed.");
      }
    } finally {
      requestRef.current = null;
      if (mountedRef.current) setBusy(false);
    }
  }

  function cancelUpload() {
    requestRef.current?.abort();
  }

  return (
    <form className="grid min-w-0 gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5" onSubmit={submit}>
      <div>
        <h2 className="font-bold text-primary">Upload approved website image</h2>
        <p className="mt-1 text-sm text-muted-foreground">JPG or PNG, maximum 1 MB. New uploads are private drafts until reviewed.</p>
      </div>

      <div className="min-w-0 space-y-2">
        <p className="text-sm font-medium">Image file</p>
        <FileUploader
          onFiles={(files) => {
            setFile(files[0] ?? null);
            setMessage("");
            setSucceeded(false);
          }}
          accept={{ "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"] }}
          maxSize={1024 * 1024}
          disabled={busy}
          label="Choose a JPG or PNG image"
          description="Select one image. Images larger than 1 MB or with unsupported file types are rejected."
        />
        {file ? (
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 p-3">
            <div className="min-w-0">
              <p className="break-all text-sm font-medium">{file.name}</p>
              <p className="text-xs text-muted-foreground">{Math.max(1, Math.ceil(file.size / 1024))} KB selected</p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => {
                setFile(null);
                setMessage("");
                setSucceeded(false);
              }}
            >
              Remove
            </Button>
          </div>
        ) : null}
      </div>

      <FormField id="media-alt-text" label="Descriptive alt text" description="Describe the meaningful content of the image for visitors using assistive technology.">
        <Input id="media-alt-text" name="altText" required minLength={3} maxLength={200} disabled={busy} />
      </FormField>

      <label className="flex min-w-0 items-start gap-2 text-sm leading-relaxed">
        <Input className="mt-0.5 size-4 h-4 w-4 shrink-0 accent-primary" type="checkbox" name="approved" value="yes" required disabled={busy} />
        <span>I have permission to publish this image and have removed private information and metadata.</span>
      </label>

      {busy ? (
        <div className="space-y-2" aria-live="polite">
          <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>Uploading image</span>
            <span>{progress}%</span>
          </div>
          <progress aria-label="Upload progress" className="h-2 w-full accent-primary" value={progress} max={100} />
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={busy || !file}>{busy ? "Uploading…" : "Upload draft"}</Button>
        {busy ? <Button type="button" variant="outline" onClick={cancelUpload}>Cancel upload</Button> : null}
        {message ? <Alert role={succeeded ? "status" : "alert"} variant={succeeded ? "success" : "destructive"} className="min-w-0 flex-1">{message}</Alert> : null}
      </div>
    </form>
  );
}
