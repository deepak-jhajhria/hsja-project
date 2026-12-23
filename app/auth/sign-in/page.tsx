
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

export default function SignInPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSignIn(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const { data, error } = await authClient.signIn.email({
                email,
                password,
            });

            if (error) {
                setError(error.message || "Invalid email or password");
                return;
            }

            if (data?.user) {
                const syncResponse = await fetch("/api/profile/sync", {
                    method: "POST",
                });

                const syncResult = await syncResponse.json();

                if (!syncResponse.ok || !syncResult.success) {
                    setError(
                        syncResult.message || "Profile synchronization failed"
                    );
                    return;
                }

                if (syncResult.role === "ADMIN") {
                    router.replace("/admin");
                } else if (syncResult.role === "STUDENT") {
                    router.replace("/student");
                } else {
                    setError("Your account does not have an active portal assigned.");
                    return;
                }

                router.refresh();
            }
        } catch {
            setError("Login failed. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center p-6">
            <form
                onSubmit={handleSignIn}
                className="w-full max-w-md space-y-4 rounded-xl border p-6"
            >
                <h1 className="text-2xl font-bold">HSJA Login</h1>

                <input
                    className="w-full rounded-md border p-3"
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <input
                    className="w-full rounded-md border p-3"
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <div className="text-right">
                    <Link
                        href="/auth/forgot-password"
                        className="text-sm text-blue-600 hover:underline"
                    >
                        Forgot Password?
                    </Link>
                </div>

                {error && (
                    <p className="text-sm text-red-600">{error}</p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-md bg-black p-3 text-white disabled:opacity-50"
                >
                    {loading ? "Signing in..." : "Sign In"}
                </button>
            </form>
        </main>
    );
}
