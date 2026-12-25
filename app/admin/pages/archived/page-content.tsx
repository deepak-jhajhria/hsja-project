
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Archive, ArrowLeft } from "lucide-react";
import { RestoreWebsitePageButton } from "@/components/admin/pages/restore-website-page-button";

export default async function ArchivedWebsitePagesPage() {
    const pages = await prisma.websitePage.findMany({
        where: {
            isArchived: true,
        },
        orderBy: {
            updatedAt: "desc",
        },
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-orange-100 p-3">
                        <Archive className="h-6 w-6 text-orange-600" />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Archived Pages
                        </h1>
                        <p className="text-sm text-gray-500">
                            View and restore archived website pages.
                        </p>
                    </div>
                </div>

                <Link
                    href="/admin/pages"
                    className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50"
                >
                    <ArrowLeft size={16} />
                    Back to Website Pages
                </Link>
            </div>

            <div className="rounded-xl border bg-white">
                <div className="border-b p-5">
                    <h2 className="font-semibold text-gray-900">
                        Archived Pages ({pages.length})
                    </h2>
                </div>

                {pages.length === 0 ? (
                    <div className="p-10 text-center text-sm text-gray-500">
                        No archived pages found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="p-4">Page Title</th>
                                    <th className="p-4">Slug</th>
                                    <th className="p-4">Archived Date</th>
                                    <th className="p-4">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {pages.map((page) => (
                                    <tr key={page.id}>
                                        <td className="p-4 font-medium text-gray-900">
                                            {page.title}
                                        </td>

                                        <td className="p-4 text-gray-600">
                                            /{page.slug}
                                        </td>

                                        <td className="p-4 text-gray-500">
                                            {page.updatedAt.toLocaleDateString("en-IN")}
                                        </td>

                                        <td className="p-4">
                                            <RestoreWebsitePageButton
                                                pageId={page.id}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
