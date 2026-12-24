
"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";
import { recoveryErrorKind } from "@/lib/auth/recovery-error";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (loading) return;

        setLoading(true);
        setMessage("");
        setError("");

        try {
            const { data, error } = await authClient.requestPasswordReset({
                email: email.trim().toLowerCase(),
                redirectTo: `${window.location.origin}/auth/reset-password`,
            });

            if (error || !data?.status) throw error;

            setMessage(
                "If this address is eligible, check your inbox and spam folder for a reset link. It may take a few minutes."
            );
        } catch (cause) {
            const kind = recoveryErrorKind(cause);
            setError(kind === "limited"
                ? "Too many requests. Wait a few minutes before trying again."
                : kind === "invalid-email"
                    ? "Enter a valid email address."
                    : "Password recovery is temporarily unavailable. Please try again later.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center p-6">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-md space-y-5 rounded-xl border p-6"
            >
                <div className="space-y-2">
                    <h1 className="text-2xl font-bold">
                        Forgot Password?
                    </h1>

                    <p className="text-sm text-gray-600">
                        Enter the email address you use to sign in to HSJA.
                    </p>
                </div>

                <label htmlFor="email" className="block text-sm font-medium">Sign-in email</label>
                <input
                    id="email"
                    type="email"
                    maxLength={254}
                    disabled={loading}
                    placeholder="Registered Email Address"
                    value={email}
                    onChange={(e) => {
                        setEmail(e.target.value);
                        setMessage("");
                        setError("");
                    }}
                    className="w-full rounded-md border p-3"
                    autoComplete="email"
                    required
                />

                {message && (
                    <p role="status" className="rounded-md bg-green-50 p-3 text-sm text-green-700">
                        {message}
                    </p>
                )}

                {error && (
                    <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-600">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-md bg-primary p-3 text-white disabled:opacity-50"
                >
                    {loading ? "Sending..." : "Send Reset Link"}
                </button>

                <p className="text-sm text-gray-600">
                    First time signing in, or no email after a few minutes? Ask your HSJA
                    administrator to check your account activation and sign-in email.
                </p>

                <div className="text-center">
                    <Link
                        href="/auth/sign-in"
                        className="text-sm text-primary hover:underline"
                    >
                        Back to Sign In
                    </Link>
                </div>
            </form>
        </main>
    );
}
