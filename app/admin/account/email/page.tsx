"use client";

import { FormEvent, useState } from "react";

export default function AdminAccountEmailPage() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch(
        sent ? "/api/admin/account/email-change/confirm" : "/api/admin/account/email-change/send-otp",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(sent ? { email, otp } : { email }),
        },
      );
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to process this request.");
      if (!sent) {
        setSent(true);
        setMessage(result.message);
      } else {
        setMessage(result.message);
        setEmail("");
        setOtp("");
        setSent(false);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl p-6 md:p-10">
      <h1 className="text-2xl font-bold text-gray-900">Change Admin email</h1>
      <p className="mt-2 text-sm text-gray-600">Verify ownership of the new email address with a one-time code.</p>
      <form onSubmit={submit} className="mt-8 space-y-5 rounded-xl border bg-white p-6 shadow-sm">
        <label className="block text-sm font-medium text-gray-700">
          New email address
          <input
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={sent || busy}
            className="mt-2 w-full rounded-lg border px-3 py-2.5"
          />
        </label>
        {sent && (
          <label className="block text-sm font-medium text-gray-700">
            Six-digit verification code
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              value={otp}
              onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
              className="mt-2 w-full rounded-lg border px-3 py-2.5"
            />
          </label>
        )}
        {message && <p role="status" className="text-sm text-green-700">{message}</p>}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={busy} className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
          {busy ? "Please wait…" : sent ? "Verify and update email" : "Send verification code"}
        </button>
        {sent && <button type="button" disabled={busy} onClick={() => { setSent(false); setOtp(""); setMessage(""); setError(""); }} className="ml-3 text-sm text-gray-600 underline">Use another email</button>}
      </form>
    </main>
  );
}
