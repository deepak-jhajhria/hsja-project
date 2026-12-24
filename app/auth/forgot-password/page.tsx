
"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        setLoading(true);
        setMessage("");
        setError("");

        try {
            const { error } = await authClient.requestPasswordReset({
                email: email.trim().toLowerCase(),
                redirectTo: `${window.location.origin}/auth/reset-password`,
            });

            if (error) {
                setError(
                    error.message || "Unable to process your request. Please try again."
                );
                return;
            }

            setMessage(
                "If an account exists with this email, a password reset link has been sent. Please check your inbox and spam folder."
            );
        } catch {
            setError("Something went wrong. Please try again.");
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
                        Enter your registered HSJA email address.
                        We will send you a password reset link if an account exists.
                    </p>
                </div>

                <input
                    type="email"
                    placeholder="Registered Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-md border p-3"
                    autoComplete="email"
                    required
                />

                {message && (
                    <p className="rounded-md bg-green-50 p-3 text-sm text-green-700">
                        {message}
                    </p>
                )}

                {error && (
                    <p className="rounded-md bg-red-50 p-3 text-sm text-red-600">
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
