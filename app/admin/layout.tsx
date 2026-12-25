
export const metadata = { robots: { index: false, follow: false } };

import { Suspense } from "react";
import { connection } from "next/server";
import { requireOrganizationRole } from "@/lib/auth/permissions";
import { AdminSidebar } from "@/components/admin/sidebar";
import { AdminHeader } from "@/components/admin/header";

async function AdminContent({
    children,
}: {
    children: React.ReactNode;
}) {
    await connection();

    const { user, roles, grants } = await requireOrganizationRole([
        "SUPER_ADMIN",
        "CENTRAL_ADMIN",
    ]);

    return (
        <div className="min-h-screen bg-background lg:flex">
            <AdminSidebar isSuper={roles.includes("SUPER_ADMIN")} grants={grants} />

            <div className="flex min-w-0 flex-1 flex-col">
                <AdminHeader
                    userName={user.name}
                    pageTitle="Admin Panel"
                />

                <main className="hsja-portal min-w-0 flex-1 overflow-x-auto p-3 sm:p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-gray-50">
                    <p className="text-sm text-gray-500">
                        Loading admin panel...
                    </p>
                </div>
            }
        >
            <AdminContent>{children}</AdminContent>
        </Suspense>
    );
}
