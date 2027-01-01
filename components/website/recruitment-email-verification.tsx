"use client";

import { useState } from "react";
import { Alert, Button, Input } from "@/components/ui";

export function RecruitmentEmailVerification() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpId, setOtpId] = useState("");
  const [verified, setVerified] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  async function sendCode() {
    setBusy(true); setMessage(""); setError(false); setVerified(false); setOtpId(""); setOtp("");
    try {
      const response = await fetch("/api/recruitment/email-otp/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }), cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to send verification code.");
      setOtpId(result.otpId); setMessage(result.message || "Code sent. It expires in five minutes.");
    } catch (e) { setError(true); setMessage(e instanceof Error ? e.message : "Unable to send verification code."); }
    finally { setBusy(false); }
  }

  async function verifyCode() {
    setBusy(true); setMessage(""); setError(false);
    try {
      const response = await fetch("/api/recruitment/email-otp/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ otpId, email, otp }), cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Incorrect verification code.");
      setVerified(true); setMessage("Email verified successfully. You can continue your application.");
    } catch (e) { setError(true); setMessage(e instanceof Error ? e.message : "Unable to verify this code."); }
    finally { setBusy(false); }
  }

  return <div className="space-y-3 rounded-xl border p-4">
    <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-semibold">Email address verification</h3><p className="text-xs text-muted-foreground">A six-digit one-time code will be sent to your inbox.</p></div>{verified && <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Verified</span>}</div>
    <input type="hidden" name="emailOtpId" value={verified ? otpId : ""} />
    <label className="block">Email address *
      <Input name="email" type="email" value={email} onChange={e => { setEmail(e.target.value); setVerified(false); setOtpId(""); setOtp(""); setMessage(""); }} required maxLength={254} autoComplete="email" readOnly={verified} />
    </label>
    {!verified && <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" disabled={busy || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)} onClick={sendCode}>{busy ? "Please wait…" : otpId ? "Resend code" : "Send OTP"}</Button>
      {otpId && <div className="flex min-w-0 flex-1 gap-2"><Input aria-label="Six-digit email OTP" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="6-digit OTP" maxLength={6} /><Button type="button" disabled={busy || otp.length !== 6} onClick={verifyCode}>{busy ? "Verifying…" : "Verify email"}</Button></div>}
    </div>}
    {message && <Alert variant={error ? "destructive" : "default"} role="status">{message}</Alert>}
  </div>;
}
