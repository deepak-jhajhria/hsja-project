import Link from "next/link";

export default function UnauthorizedPage() {
    return (
        <main className="flex min-h-screen items-center justify-center p-6">
            <div className="text-center">
                <h1 className="text-3xl font-bold">
                    Access Denied
                </h1>

                <p className="mt-3 text-gray-600">
                    You do not have permission to access this page.
                </p>

                <Link
                    href="/"
                    className="mt-6 inline-block rounded-md bg-primary px-5 py-2 text-white"
                >
                    Go to Homepage
                </Link>
                <Link href="/auth/sign-in" className="mt-4 block font-semibold text-primary underline">Choose the correct login portal</Link>
            </div>
        </main>
    );
}