
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { FileText, Archive } from "lucide-react";
import { WebsitePageForm } from "@/components/admin/pages/website-page-form";
import { EditWebsitePageForm } from "@/components/admin/pages/edit-website-page-form";
import { ArchiveWebsitePageButton } from "@/components/admin/pages/archive-website-page-button";

export default async function WebsitePagesPage() {
    const pages = await prisma.websitePage.findMany({
        where: {
            isArchived: false,
        },
        orderBy: { createdAt: "desc" },
    });

    const archivedCount = await prisma.websitePage.count({
        where: {
            isArchived: true,
        },
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-emerald-100 p-3">
                        <FileText className="h-6 w-6 text-emerald-600" />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Website Pages
                        </h1>
                        <p className="text-sm text-gray-500">
                            Create and manage HSJA website content.
                        </p>
                    </div>
                </div>

                <Link
                    href="/admin/pages/archived"
                    className="inline-flex items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-medium text-orange-700 hover:bg-orange-100"
                >
                    <Archive size={17} />
                    Archived Pages ({archivedCount})
                </Link>
            </div>

            <WebsitePageForm />

            <div className="rounded-xl border bg-white">
                <div className="border-b p-5">
                    <h2 className="font-semibold text-gray-900">
                        All Website Pages ({pages.length})
                    </h2>
                </div>

                {pages.length === 0 ? (
                    <div className="p-10 text-center text-sm text-gray-500">
                        No website pages created yet.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="p-4">Page Title</th>
                                    <th className="p-4">Slug</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4">Created</th>
                                    <th className="p-4">Actions</th>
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

                                        <td className="p-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                    page.isPublished
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-yellow-100 text-yellow-700"
                                                }`}
                                            >
                                                {page.isPublished
                                                    ? "Published"
                                                    : "Draft"}
                                            </span>
                                        </td>

                                        <td className="p-4 text-gray-500">
                                            {page.createdAt.toLocaleDateString("en-IN")}
                                        </td>

                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                <EditWebsitePageForm page={page} />

                                                <ArchiveWebsitePageButton
                                                    pageId={page.id}
                                                />
                                            </div>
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
