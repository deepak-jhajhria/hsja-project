
import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { Newspaper, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { RestoreNewsButton } from "@/components/admin/news/restore-news-button";

async function ArchivedNewsContent() {
    await connection();

    const news = await prisma.news.findMany({
        where: {
            isArchived: true,
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-orange-100 p-3">
                        <Newspaper className="h-6 w-6 text-orange-600" />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Archived News
                        </h1>
                        <p className="text-sm text-gray-500">
                            View and manage archived HSJA news.
                        </p>
                    </div>
                </div>

                <Link
                    href="/admin/news"
                    className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to News
                </Link>
            </div>

            <div className="rounded-xl border bg-white">
                <div className="border-b p-5">
                    <h2 className="font-semibold text-gray-900">
                        Archived Articles ({news.length})
                    </h2>
                </div>

                {news.length === 0 ? (
                    <div className="p-10 text-center text-sm text-gray-500">
                        No archived news found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="p-4">News Title</th>
                                    <th className="p-4">Slug</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4">Archived</th>
                                    <th className="p-4">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {news.map((item) => (
                                    <tr key={item.id}>
                                        <td className="p-4 font-medium text-gray-900">
                                            {item.title}
                                        </td>

                                        <td className="p-4 text-gray-600">
                                            /news/{item.slug}
                                        </td>

                                        <td className="p-4">
                                            <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-medium text-orange-700">
                                                Archived
                                            </span>
                                        </td>

                                        <td className="p-4 text-gray-500">
                                            {item.updatedAt.toLocaleDateString("en-IN")}
                                        </td>

                                        <td className="p-4">
                                            <RestoreNewsButton id={item.id} />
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

export default function ArchivedNewsPage() {
    return (
        <Suspense
            fallback={
                <div className="p-10 text-center text-gray-500">
                    Loading Archived News...
                </div>
            }
        >
            <ArchivedNewsContent />
        </Suspense>
    );
}
