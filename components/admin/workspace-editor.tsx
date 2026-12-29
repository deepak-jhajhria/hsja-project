"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, FormField, Input, SelectField, Textarea } from "@/components/ui";
import { workspaceKinds, managedPages, type WorkspaceKind } from "@/lib/workspace-kinds";

type RecordItem = {
  id: string;
  kind: string;
  title: string;
  body: string;
  status: string;
  branchId: string | null;
  batchId: string | null;
  eventDate: string | null;
  imageUrl: string | null;
  targetPage: string | null;
};
type Branch = { id: string; name: string };
type Batch = { id: string; name: string; branchId: string };

export function WorkspaceEditor({ records, branches, batches }: {
  records: RecordItem[];
  branches: Branch[];
  batches: Batch[];
}) {
  const router = useRouter();
  const [kind, setKind] = useState<WorkspaceKind>("EVENT");
  const [record, setRecord] = useState<RecordItem | null>(null);
  const [branch, setBranch] = useState("");
  const [batch, setBatch] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [succeeded, setSucceeded] = useState(false);
  const [query, setQuery] = useState("");

  function select(item: RecordItem | null) {
    setRecord(item);
    setBranch(item?.branchId || "");
    setBatch(item?.batchId || "");
    setMessage("");
    setSucceeded(false);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setSucceeded(false);
    const data = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await fetch("/api/admin/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: record?.id,
          kind,
          title: data.title,
          body: data.body,
          status: data.status,
          branchId: data.branchId || null,
          batchId: data.batchId || null,
          eventDate: data.eventDate || null,
          imageUrl: data.imageUrl || null,
          targetPage: data.targetPage || null,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to save record.");
      select(null);
      setMessage("Record saved successfully.");
      setSucceeded(true);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  }

  const visibleRecords = records.filter((item) =>
    item.kind === kind && `${item.title} ${item.body}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="min-w-0 space-y-5">
      <div className="max-w-sm">
        <SelectField
          id="workspace-module"
          name="module"
          label="Content module"
          value={kind}
          onValueChange={(value) => {
            setKind((value || "EVENT") as WorkspaceKind);
            select(null);
          }}
          options={Object.entries(workspaceKinds).map(([value, label]) => ({ value, label }))}
        />
      </div>

      <div className="grid min-w-0 gap-5 xl:grid-cols-2">
        <form key={`${kind}-${record?.id || "new"}`} onSubmit={save} className="grid min-w-0 content-start gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
          <div>
            <h2 className="text-xl font-bold text-primary">{record ? "Edit" : "Create"} {workspaceKinds[kind]}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              For homepage sections choose a home-* target. The newest published record replaces its default heading and text. Draft placeholders are not approved public information. Do not enter identity documents, banking details or sensitive personal information here.
            </p>
          </div>

          <FormField id="workspace-title" label="Title">
            <Input id="workspace-title" name="title" required maxLength={200} defaultValue={record?.title} placeholder="Enter a clear content title" />
          </FormField>
          <FormField id="workspace-body" label="Content / notes">
            <Textarea id="workspace-body" name="body" required rows={7} maxLength={20000} defaultValue={record?.body} placeholder="Enter approved content or internal notes" />
          </FormField>

          <div className="grid min-w-0 gap-3 sm:grid-cols-2">
            <SelectField
              id="workspace-status"
              name="status"
              label="Status"
              defaultValue={record?.status || "DRAFT"}
              options={[
                { value: "DRAFT", label: "Draft" },
                { value: "PUBLISHED", label: "Published" },
                { value: "ARCHIVED", label: "Archived" },
              ]}
            />
            <FormField id="workspace-date" label="Date">
              <Input id="workspace-date" type="date" name="eventDate" defaultValue={record?.eventDate?.slice(0, 10) || ""} />
            </FormField>
            <input type="hidden" name="branchId" value={branch} />
            <input type="hidden" name="batchId" value={batch} />
            <SelectField
              id="workspace-branch"
              name="branchChoice"
              label="Branch"
              value={branch || "__organisation__"}
              onValueChange={(value) => { setBranch(!value || value === "__organisation__" ? "" : value); setBatch(""); }}
              options={[
                { value: "__organisation__", label: "Organisation-wide" },
                ...branches.map((item) => ({ value: item.id, label: item.name })),
              ]}
            />
            <SelectField
              id="workspace-batch"
              name="batchChoice"
              label="Batch"
              value={batch || "__all__"}
              onValueChange={(value) => setBatch(!value || value === "__all__" ? "" : value)}
              options={[
                { value: "__all__", label: "All in scope" },
                ...batches.filter((item) => item.branchId === branch).map((item) => ({ value: item.id, label: item.name })),
              ]}
            />
          </div>

          {kind === "WEBSITE_SECTION" ? (
            <SelectField
              id="workspace-target-page"
              name="targetPage"
              label="Website page / homepage section"
              required
              defaultValue={record?.targetPage || "home"}
              options={managedPages.map((page) => ({ value: page, label: page }))}
            />
          ) : null}

          <FormField id="workspace-image-url" label="Authorised image URL (optional)">
            <Input id="workspace-image-url" name="imageUrl" type="url" defaultValue={record?.imageUrl || ""} placeholder="https://…" />
          </FormField>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save record"}</Button>
            <Button type="button" variant="outline" onClick={() => select(null)}>New record</Button>
          </div>
          {message ? <Alert role={succeeded ? "status" : "alert"} variant={succeeded ? "success" : "destructive"}>{message}</Alert> : null}
        </form>

        <section className="min-w-0 space-y-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
          <div>
            <h2 className="text-xl font-bold text-primary">Content records</h2>
            <p className="mt-1 text-sm text-muted-foreground">{visibleRecords.length} records in {workspaceKinds[kind]}.</p>
          </div>
          <FormField id="workspace-search" label="Search records">
            <Input id="workspace-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search title or content…" />
          </FormField>
          <div className="max-h-[70vh] space-y-2 overflow-y-auto pr-1">
            {visibleRecords.map((item) => (
              <article key={item.id} className="min-w-0 rounded-xl border border-border p-3">
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                  <strong className="min-w-0 break-words text-sm">{item.title}</strong>
                  <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold">{item.status}</span>
                </div>
                <p className="mt-2 line-clamp-3 whitespace-pre-wrap break-words text-sm text-muted-foreground">{item.body}</p>
                <Button type="button" variant="link" size="sm" className="mt-2 px-0" onClick={() => select(item)}>Edit record</Button>
              </article>
            ))}
            {!visibleRecords.length ? <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">{query ? "No matching records." : "No records in this module yet."}</p> : null}
          </div>
        </section>
      </div>
    </div>
  );
}
