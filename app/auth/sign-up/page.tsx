
"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

export default function SignUpPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSignUp(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const { data, error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        setError(error.message || "Signup failed. Please try again.");
        return;
      }

      if (data?.user) {
        setSuccess(true);
        setPassword("");
      } else {
        setError("Account creation could not be confirmed. Please try again.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md space-y-4 rounded-xl border p-6 text-center">
          <h1 className="text-2xl font-bold text-green-700">
            Account created
          </h1>

          <p className="text-sm text-gray-600">
            Please check your email and complete email verification
            before signing in to the HSJA portal.
          </p>

          <p className="break-all text-sm font-medium">
            {email.trim().toLowerCase()}
          </p>

          <Link
            href="/auth/sign-in"
            className="block w-full rounded-md bg-black p-3 text-white"
          >
            Go to Sign In
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <form
        onSubmit={handleSignUp}
        className="w-full max-w-md space-y-4 rounded-xl border p-6"
      >
        <h1 className="text-2xl font-bold">
          Create HSJA Account
        </h1>

        <p className="text-sm text-gray-600">
          Use the same email address that was registered by your
          HSJA training centre.
        </p>

        <input
          className="w-full rounded-md border p-3"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          minLength={2}
          maxLength={150}
          required
        />

        <input
          className="w-full rounded-md border p-3"
          type="email"
          placeholder="Registered Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          maxLength={254}
          required
        />

        <input
          className="w-full rounded-md border p-3"
          type="password"
          placeholder="Password (minimum 8 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-black p-3 text-white disabled:opacity-50"
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>

        <p className="text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link
            href="/auth/sign-in"
            className="text-blue-600 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </main>
  );
}
