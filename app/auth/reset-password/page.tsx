
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth/client";
import { recoveryErrorKind } from "@/lib/auth/recovery-error";

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={<p role="status" className="p-6 text-center">Opening reset link…</p>}>
            <ResetPasswordForm />
        </Suspense>
    );
}

function ResetPasswordForm() {
    const router = useRouter();
    const params = useSearchParams();
    const token = params.get("token");

    const [rejected, setRejected] = useState(false);
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        if (!message) return;
        const timer = window.setTimeout(() => router.replace("/auth/sign-in"), 2000);
        return () => window.clearTimeout(timer);
    }, [message, router]);

    const invalidLink = !token || params.has("error") || rejected;
    if (invalidLink || message) {
        return (
            <main className="flex min-h-screen items-center justify-center p-6">
                <div className="hsja-card w-full max-w-md space-y-5 p-6 text-center">
                    <h1 className="text-2xl font-bold">{invalidLink ? "Request a new link" : "Password updated"}</h1>
                    <p role={invalidLink ? "alert" : "status"}>
                        {invalidLink ? "This reset link is missing, invalid, expired or already used." : message}
                    </p>
                    <Link className="hsja-button hsja-button-primary w-full"
                        href={invalidLink ? "/auth/forgot-password" : "/auth/sign-in"}>
                        {invalidLink ? "Request a new reset link" : "Sign in"}
                    </Link>
                </div>
            </main>
        );
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (loading || !token) return;

        setError("");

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
            const { data, error } = await authClient.resetPassword({
                newPassword: password,
                token,
            });

            if (error || !data?.status) throw error;
            setPassword("");
            setConfirmPassword("");
            setMessage("Redirecting to sign in with your new password…");
        } catch (cause) {
            const kind = recoveryErrorKind(cause);
            if (kind === "invalid-link") {
                setRejected(true);
            } else {
                setError(kind === "limited"
                    ? "Too many attempts. Wait a few minutes before trying again."
                    : "We couldn’t confirm the password update. Try signing in or request a new link.");
            }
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
                        Choose a new password with 8 to 128 characters.
                    </p>
                </div>

                <input
                    className="w-full rounded-md border p-3"
                    type="password"
                    aria-label="New password"
                    disabled={loading}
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
                    aria-label="Confirm new password"
                    disabled={loading}
                    placeholder="Confirm New Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    required
                />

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
                    {loading ? "Updating Password..." : "Update Password"}
                </button>

                <div className="flex flex-wrap justify-center gap-4 text-center">
                    <Link href="/auth/forgot-password" className="text-sm text-primary hover:underline">
                        Request a new link
                    </Link>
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
