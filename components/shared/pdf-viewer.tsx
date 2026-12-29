"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { ChevronLeft, ChevronRight, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PdfViewer({ file, className = "" }: { file: File | null; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const documentRef = useRef<PDFDocumentProxy | null>(null);
  const loadingTaskRef = useRef<{ destroy: () => Promise<void> } | null>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    documentRef.current = null;
    renderTaskRef.current?.cancel();

    if (!file) {
      setPage(1);
      setPageCount(0);
      setLoading(false);
      setError(null);
      return;
    }

    const currentFile = file;

    async function loadDocument() {
      setPage(1);
      setPageCount(0);
      setError(null);
      setLoading(true);
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/build/pdf.worker.min.mjs",
          import.meta.url,
        ).toString();
        const bytes = new Uint8Array(await currentFile.arrayBuffer());
        const task = pdfjs.getDocument({ data: bytes });
        loadingTaskRef.current = task;
        const document = await task.promise;
        if (cancelled) {
          await task.destroy();
          return;
        }
        documentRef.current = document;
        setPageCount(document.numPages);
      } catch {
        if (!cancelled) setError("This PDF could not be opened. Check that the file is valid and not password-protected.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadDocument();
    return () => {
      cancelled = true;
      renderTaskRef.current?.cancel();
      documentRef.current = null;
      const loadingTask = loadingTaskRef.current;
      loadingTaskRef.current = null;
      if (loadingTask) void loadingTask.destroy();
    };
  }, [file]);

  useEffect(() => {
    let cancelled = false;
    async function renderPage() {
      const document = documentRef.current;
      const canvas = canvasRef.current;
      if (!document || !canvas || page < 1 || page > pageCount) return;
      renderTaskRef.current?.cancel();
      try {
        const pdfPage = await document.getPage(page);
        if (cancelled) return;
        const viewport = pdfPage.getViewport({ scale: 1.35 });
        const context = canvas.getContext("2d");
        if (!context) {
          setError("PDF canvas is not supported in this browser.");
          return;
        }
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const task = pdfPage.render({ canvas, canvasContext: context, viewport });
        renderTaskRef.current = task;
        await task.promise;
      } catch (cause) {
        if (!cancelled && !(cause instanceof Error && cause.name === "RenderingCancelledException")) {
          setError("The selected PDF page could not be rendered.");
        }
      }
    }
    void renderPage();
    return () => {
      cancelled = true;
      renderTaskRef.current?.cancel();
    };
  }, [page, pageCount]);

  if (!file) {
    return <div className={"flex min-h-48 flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground " + className}>
      <FileText aria-hidden="true" className="size-8" />
      Select a PDF file to preview it.
    </div>;
  }

  return (
    <section aria-label="PDF preview" aria-busy={loading} className={"min-w-0 space-y-3 " + className}>
      {loading ? <p role="status" className="text-sm text-muted-foreground">Loading PDF…</p> : null}
      {error ? <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</p> : null}
      <div className="flex min-w-0 justify-center overflow-auto rounded-xl border bg-muted/20 p-2 sm:p-4">
        <canvas ref={canvasRef} aria-label={"PDF page " + page} className="h-auto max-w-full shadow-sm" />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button type="button" size="sm" variant="outline" disabled={page <= 1 || loading} onClick={() => setPage((current) => Math.max(1, current - 1))}>
          <ChevronLeft aria-hidden="true" className="mr-1 size-4" /> Previous
        </Button>
        <span aria-live="polite" className="min-w-24 text-center text-sm text-muted-foreground">
          {pageCount ? "Page " + page + " of " + pageCount : "—"}
        </span>
        <Button type="button" size="sm" variant="outline" disabled={!pageCount || page >= pageCount || loading} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}>
          Next <ChevronRight aria-hidden="true" className="ml-1 size-4" />
        </Button>
      </div>
    </section>
  );
}
