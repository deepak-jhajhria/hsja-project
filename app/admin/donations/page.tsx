"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type DonationRow = {
  id: string;
  reference: string;
  name: string;
  email: string;
  phone: string;
  amount: string;
  purpose: string;
  utr: string;
  status: "PENDING" | "VERIFIED" | "REJECTED" | string;
  createdAt: string;
  receiptNumber?: string | null;
};

type DonationListResponse = {
  rows?: DonationRow[];
  message?: string;
};

export default function DonationsAdmin() {
  const [rows, setRows] = useState<DonationRow[]>([]);
  const [error, setError] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const response = await fetch("/api/admin/donations", { cache: "no-store" });
      const data = (await response.json()) as DonationListResponse;
      if (!response.ok) throw new Error(data.message || "Unable to load donations.");
      setRows(data.rows ?? []);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load donations.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    async function loadInitialDonations() {
      try {
        const response = await fetch("/api/admin/donations", { cache: "no-store" });
        const data = (await response.json()) as DonationListResponse;
        if (!response.ok) throw new Error(data.message || "Unable to load donations.");
        if (active) {
          setRows(data.rows ?? []);
          setError("");
        }
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Unable to load donations.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadInitialDonations();
    return () => { active = false; };
  }, []);

  async function review(id: string, status: "VERIFIED" | "REJECTED") {
    setBusy(id);
    try {
      const response = await fetch("/api/admin/donations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          status,
          note: notes[id] || "Checked against bank credit",
        }),
      });
      const data = (await response.json()) as { message?: string };
      if (!response.ok) throw new Error(data.message || "Review failed.");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Review failed.");
    } finally {
      setBusy("");
    }
  }

  return (
    <main className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="hsja-heading">Donation management</h1>
          <p className="text-sm text-muted-foreground">Verify every UPI reference against actual bank credits.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/api/admin/donations/export" className="hsja-button hsja-button-outline">Export CSV</Link>
          <button type="button" onClick={() => void load()} className="hsja-button hsja-button-outline">Refresh</button>
        </div>
      </div>
      {error && <p role="alert" className="rounded bg-red-50 p-3 text-red-700">{error}</p>}
      <div className="grid gap-3 sm:grid-cols-3">
        {["PENDING", "VERIFIED", "REJECTED"].map((status) => (
          <div key={status} className="hsja-card p-4">
            <p>{status}</p>
            <strong className="text-2xl">{rows.filter((row) => row.status === status).length}</strong>
          </div>
        ))}
      </div>
      {loading && <p role="status" className="text-sm text-muted-foreground">Loading donations…</p>}
      {!loading && rows.length === 0 && !error && <p className="hsja-card p-5 text-sm text-muted-foreground">No donations found.</p>}
      <div className="space-y-3">
        {rows.map((row) => (
          <article key={row.id} className="hsja-card min-w-0 space-y-3 p-4">
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <strong>{row.reference}</strong>
                <p className="text-sm text-muted-foreground">{row.name} · {row.email} · {row.phone}</p>
              </div>
              <div className="text-right">
                <strong className="text-xl">₹{Number(row.amount).toLocaleString("en-IN")}</strong>
                <p>{row.status}</p>
              </div>
            </div>
            <p className="break-all text-sm">UTR: {row.utr} · {row.purpose}</p>
            {row.status === "PENDING" && (
              <>
                <input
                  value={notes[row.id] || ""}
                  onChange={(event) => setNotes((current) => ({ ...current, [row.id]: event.target.value }))}
                  placeholder="Bank statement verification note"
                  className="w-full rounded-xl border p-3"
                />
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={!!busy} onClick={() => void review(row.id, "VERIFIED")} className="hsja-button">Verify bank credit</button>
                  <button type="button" disabled={!!busy} onClick={() => void review(row.id, "REJECTED")} className="hsja-button hsja-button-outline">Reject</button>
                </div>
              </>
            )}
            {row.status === "VERIFIED" && (
              <Link href={`/donation-receipt/${row.id}`} className="font-semibold text-primary underline">Open acknowledgement</Link>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}
