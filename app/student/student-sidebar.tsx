
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

const navigation = [
    { name: "Dashboard", href: "/student", active: true },
    { name: "My Courses", href: "/student/courses", active: true },
    { name: "My Fees", href: "/student/fees", active: true },
    { name: "My Profile", href: "/student/profile", active: true },
    { name: "Settings", href: "/student/settings", active: true },
];

export default function StudentSidebar() {
    const pathname = usePathname();
    const router = useRouter();

    async function handleLogout() {
        try {
            const { error } = await authClient.signOut();

            if (error) {
                alert(error.message || "Logout failed");
                return;
            }

            router.replace("/auth/sign-in");
            router.refresh();
        } catch {
            alert("Unable to logout. Please try again.");
        }
    }

    return (
        <aside className="flex w-full flex-col border-r bg-white md:min-h-screen md:w-64">
            <div className="border-b p-6">
                <h2 className="text-xl font-bold">HSJA</h2>
                <p className="mt-1 text-sm text-gray-500">
                    Student Portal
                </p>
            </div>

            <nav className="flex-1 space-y-2 p-4">
                {navigation.map((item) => (
                    <div key={item.name}>
                        {item.active ? (
                            <Link
                                href={item.href}
                                className={`block rounded-lg px-4 py-3 text-sm font-medium ${pathname === item.href
                                    ? "bg-black text-white"
                                    : "text-gray-700 hover:bg-gray-100"
                                    }`}
                            >
                                {item.name}
                            </Link>
                        ) : (
                            <div className="flex items-center justify-between rounded-lg px-4 py-3 text-sm text-gray-400">
                                <span>{item.name}</span>
                                <span className="text-xs">Coming Soon</span>
                            </div>
                        )}
                    </div>
                ))}
            </nav>

            <div className="border-t p-4">
                <button
                    onClick={handleLogout}
                    className="w-full rounded-lg px-4 py-3 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                >
                    Logout
                </button>
            </div>
        </aside>
    );
}
