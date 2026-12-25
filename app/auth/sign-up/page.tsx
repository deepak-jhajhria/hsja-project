"use client";

import {PasswordField} from "@/components/ui/password-field";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

type Step = "signup" | "verify" | "done";
type Operation = "signup" | "verify" | "resend";

function errorMessage(cause: unknown, operation: Operation): string {
  const outer = cause && typeof cause === "object" ? cause as Record<string, unknown> : {};
  const inner = outer.error && typeof outer.error === "object" ? outer.error as Record<string, unknown> : {};
  const code = String(inner.code ?? outer.code ?? "").toUpperCase();
  const status = inner.status ?? outer.status;
  if (status === 429 || /TOO_MANY|RATE_LIMIT/.test(code)) return "Too many attempts. Wait a few minutes before trying again.";
  if (/SIGN_UP_DISABLED/.test(code)) return "New account creation is disabled. Contact your HSJA administrator.";
  if (/ALREADY_EXISTS|ALREADY_REGISTERED/.test(code)) return "An account may already exist. Use Verify an existing account or Sign in.";
  if (/EXPIRED|INVALID_OTP|OTP_NOT_FOUND|INVALID_CODE/.test(code)) return "The verification code is invalid or expired. Check the latest email or request a new code.";
  if (operation === "verify") return "Email verification could not be confirmed. Check the code or request a new one.";
  if (operation === "resend") return "Unable to confirm that a code was sent. Try again later.";
  return "Account creation could not be confirmed. If you received a code, use Verify an existing account.";
}

export default function SignUpPage() {
  const [step, setStep] = useState<Step>("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [lastSentAt, setLastSentAt] = useState(0);
  const normalizedEmail = email.trim().toLowerCase();

  function changeStep(next: Step) {
    setStep(next);
    setPassword("");
    setOtp("");
    setError("");
    setNotice("");
  }

  async function handleSignUp(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const { data, error } = await authClient.signUp.email({
        name: name.trim(), email: normalizedEmail, password,
      });
      if (error || !data?.user) throw error ?? new Error("Unconfirmed signup");
      changeStep(data.user.emailVerified === true ? "done" : "verify");
      setLastSentAt(Date.now());
      setNotice("Check your inbox or spam folder for the verification code.");
    } catch (cause) {
      setError(errorMessage(cause, "signup"));
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const { data, error } = await authClient.emailOtp.verifyEmail({ email: normalizedEmail, otp: otp.trim() });
      if (error || !data) throw error ?? new Error("Unconfirmed verification");
      changeStep("done");
    } catch (cause) {
      setError(errorMessage(cause, "verify"));
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (loading) return;
    setError("");
    setNotice("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || normalizedEmail.length > 254) {
      setError("Enter your registered email address first.");
      return;
    }
    if (Date.now() - lastSentAt < 60_000) {
      setError("Wait at least 60 seconds before requesting another code.");
      return;
    }
    setLoading(true);
    setLastSentAt(Date.now());
    try {
      const { data, error } = await authClient.emailOtp.sendVerificationOtp({ email: normalizedEmail, type: "email-verification" });
      if (error || !data) throw error ?? new Error("Unconfirmed resend");
      setOtp("");
      setNotice("If eligible, a new verification code has been requested. Use the latest code in your inbox.");
    } catch (cause) {
      setError(errorMessage(cause, "resend"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="hsja-card w-full max-w-md space-y-5 p-6">
        {step === "done" ? (
          <div className="space-y-4 text-center">
            <h1 className="text-2xl font-bold text-primary">Email verified</h1>
            <p role="status" className="text-sm text-muted-foreground">Your email verification is complete. Sign in with your password to open the portal assigned by HSJA.</p>
            <Link href="/auth/sign-in" className="hsja-button hsja-button-primary w-full">Go to Sign In</Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-primary">{step === "signup" ? "Create HSJA Account" : "Verify your email"}</h1>
            <p className="text-sm text-muted-foreground">{step === "signup" ? "Use the same email address that was registered by HSJA." : "Enter the verification code sent to your registered email. If it has expired, request a new code."}</p>
            <form onSubmit={step === "signup" ? handleSignUp : handleVerify} className="hsja-form space-y-4">
              {step === "signup" && <label>Full name<input autoComplete="name" value={name} onChange={e => setName(e.target.value)} minLength={2} maxLength={150} disabled={loading} required /></label>}
              <label>Registered email address<input type="email" autoComplete="email" value={email} onChange={e => { setEmail(e.target.value); setOtp(""); setNotice(""); setError(""); }} maxLength={254} disabled={loading} required /></label>
              {step === "signup" ? (
                <PasswordField label="Password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} minLength={8} maxLength={128} disabled={loading} required />
              ) : (
                <label>Verification code<input type="text" inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ""))} pattern="[0-9]{6}" maxLength={6} minLength={6} placeholder="6-digit code" disabled={loading} required /></label>
              )}
              {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              {notice && <p role="status" className="rounded-md bg-secondary p-3 text-sm">{notice}</p>}
              <button type="submit" disabled={loading} className="hsja-button hsja-button-primary w-full">{loading ? "Please wait…" : step === "signup" ? "Create Account" : "Verify Email"}</button>
              {step === "verify" && <button type="button" disabled={loading} onClick={() => void handleResend()} className="hsja-button w-full border border-border text-primary">Resend verification code</button>}
            </form>
            <div className="flex flex-wrap justify-center gap-3 text-sm">
              <button type="button" disabled={loading} onClick={() => changeStep(step === "signup" ? "verify" : "signup")} className="font-semibold text-primary underline">{step === "signup" ? "Verify an existing account" : "Back to account creation"}</button>
              <Link href="/auth/sign-in" className="font-semibold text-primary underline">Sign in</Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
