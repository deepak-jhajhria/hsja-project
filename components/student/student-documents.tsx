"use client";

import { useCallback, useEffect, useState } from "react";

type DocumentItem = { id: string; documentType: string; fileName: string; mimeType: string; sizeBytes: number; createdAt: string };

export function StudentDocuments() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [documentType, setDocumentType] = useState("Identity Proof");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const response = await fetch("/api/student/documents", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error(result.message || "Unable to load documents.");
    setDocuments(result.documents);
  }, []);

  useEffect(() => {
    // Defer loading so the resulting state updates are not synchronous with the effect.
    const timer = window.setTimeout(() => {
      void load().catch((e) =>
        setError(e instanceof Error ? e.message : "Unable to load documents.")
      );
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setMessage("");
    if (!file) { setError("Please select a file."); return; }
    const form = new FormData(); form.set("documentType", documentType); form.set("file", file);
    setBusy(true);
    try {
      const response = await fetch("/api/student/documents", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Upload failed.");
      setFile(null); setMessage("Document uploaded successfully.");
      const input = document.getElementById("student-document-file") as HTMLInputElement | null;
      if (input) input.value = "";
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Upload failed."); }
    finally { setBusy(false); }
  }

  return <section className="mt-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
    <h2 className="text-lg font-semibold text-gray-900">My Documents</h2>
    <p className="mt-1 text-sm text-gray-500">PDF, JPG or PNG only. Maximum file size: 5 MB.</p>
    <form onSubmit={upload} className="mt-4 grid gap-3 sm:grid-cols-3">
      <label className="text-sm font-medium text-gray-700">Document type
        <select value={documentType} onChange={(e) => setDocumentType(e.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5">
          <option>Identity Proof</option><option>Address Proof</option><option>Educational Certificate</option><option>Photograph</option><option>Other</option>
        </select>
      </label>
      <label className="text-sm font-medium text-gray-700 sm:col-span-2">Choose file
        <input id="student-document-file" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2" />
      </label>
      <div className="sm:col-span-3"><button disabled={busy || !file} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{busy ? "Uploading..." : "Upload document"}</button></div>
    </form>
    {message && <p className="mt-3 text-sm text-green-700">{message}</p>}{error && <p className="mt-3 text-sm text-red-700">{error}</p>}
    <div className="mt-5 divide-y divide-gray-100">{documents.map((doc) => <div key={doc.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
      <div><p className="font-medium text-gray-800">{doc.fileName}</p><p className="text-gray-500">{doc.documentType} · {(doc.sizeBytes / 1024 / 1024).toFixed(2)} MB</p></div>
      <a href={`/api/student/documents/${doc.id}/download`} className="font-medium text-blue-700 hover:underline">Download</a>
    </div>)}{documents.length === 0 && <p className="py-3 text-sm text-gray-500">No documents uploaded yet.</p>}</div>
  </section>;
}
