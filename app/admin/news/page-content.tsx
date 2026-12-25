
import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { Newspaper } from "lucide-react";
import { NewsForm } from "@/components/admin/news/news-form";
import { EditNewsForm } from "@/components/admin/news/edit-news-form";
import { EditNewsButton } from "@/components/admin/news/edit-news-button";
import { ArchiveNewsButton } from "@/components/admin/news/archive-news-button";

async function NewsContent() {
    await connection();

    const news = await prisma.news.findMany({
        where: {
            isArchived: false,
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <div className="rounded-lg bg-emerald-100 p-3">
                    <Newspaper className="h-6 w-6 text-emerald-600" />
                </div>

                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        News Management
                    </h1>
                    <p className="text-sm text-gray-500">
                        Create and manage HSJA news and announcements.
                    </p>
                </div>
            </div>

            <NewsForm />

            <div className="rounded-xl border bg-white">
                <div className="border-b p-5">
                    <h2 className="font-semibold text-gray-900">
                        All News ({news.length})
                    </h2>
                </div>

                {news.length === 0 ? (
                    <div className="p-10 text-center text-sm text-gray-500">
                        No news articles created yet.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="p-4">News Title</th>
                                    <th className="p-4">Slug</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4">Created</th>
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
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                    item.isPublished
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-yellow-100 text-yellow-700"
                                                }`}
                                            >
                                                {item.isPublished
                                                    ? "Published"
                                                    : "Draft"}
                                            </span>
                                        </td>

                                        <td className="p-4 text-gray-500">
                                            {item.createdAt.toLocaleDateString("en-IN")}
                                        </td>

                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                <EditNewsButton>
                                                    <EditNewsForm news={item} />
                                                </EditNewsButton>

                                                <ArchiveNewsButton id={item.id} />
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

export default function NewsPage() {
    return (
        <Suspense
            fallback={
                <div className="p-10 text-center text-gray-500">
                    Loading News Management...
                </div>
            }
        >
            <NewsContent />
        </Suspense>
    );
}
