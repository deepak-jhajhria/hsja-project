
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

export default function ResetPasswordPage() {
    const router = useRouter();

    const [token, setToken] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        // Read the URL after mount; defer state updates to avoid cascading renders.
        const timer = window.setTimeout(() => {
            const params = new URLSearchParams(window.location.search);
            const resetToken = params.get("token");
            const tokenError = params.get("error");

            if (resetToken) {
                setToken(resetToken);
            } else if (tokenError) {
                setError(
                    "Reset link is invalid or expired. Please request a new link."
                );
            } else {
                setError("Password reset token is missing.");
            }
        }, 0);

        return () => window.clearTimeout(timer);
    }, []);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        setError("");
        setMessage("");

        if (!token) {
            setError("Invalid or expired reset link.");
            return;
        }

        if (password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }

        if (password.length > 128) {
            setError("Password cannot exceed 128 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const { error } = await authClient.resetPassword({
                newPassword: password,
                token,
            });

            if (error) {
                setError(
                    error.message ||
                    "Unable to reset password. Please request a new link."
                );
                return;
            }

            setMessage(
                "Password updated successfully. Redirecting to login..."
            );

            setTimeout(() => {
                router.replace("/auth/sign-in");
            }, 2000);
        } catch {
            setError(
                "Something went wrong. Please request a new reset link."
            );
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
                        Set New Password
                    </h1>

                    <p className="text-sm text-gray-600">
                        Enter your new password below to secure your HSJA account.
                    </p>
                </div>

                <input
                    className="w-full rounded-md border p-3"
                    type="password"
                    placeholder="New Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    required
                />

                <input
                    className="w-full rounded-md border p-3"
                    type="password"
                    placeholder="Confirm New Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    required
                />

                {error && (
                    <p className="rounded-md bg-red-50 p-3 text-sm text-red-600">
                        {error}
                    </p>
                )}

                {message && (
                    <p className="rounded-md bg-green-50 p-3 text-sm text-green-700">
                        {message}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading || !token || !!message}
                    className="w-full rounded-md bg-primary p-3 text-white disabled:opacity-50"
                >
                    {loading ? "Updating Password..." : "Update Password"}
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
