
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Textarea } from "@/components/ui";
import { Plus, Save, Send } from "lucide-react";

export function NewsForm() {
    const router = useRouter();

    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        title: "",
        slug: "",
        excerpt: "",
        content: "",
        featuredImageUrl: "",
        metaTitle: "",
        metaDescription: "",
    });

    function handleTitleChange(value: string) {
        setForm((prev) => ({
            ...prev,
            title: value,
            slug: value
                .toLowerCase()
                .trim()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, ""),
        }));
    }

    async function handleSubmit(isPublished: boolean) {
        if (!form.title.trim() || !form.content.trim()) {
            alert("Please enter news title and content.");
            return;
        }

        if (form.slug.length < 3) {
            alert("News slug must be at least 3 characters.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch("/api/news", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ...form,
                    isPublished,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                alert(result.message || "Failed to create news.");
                return;
            }

            alert(result.message || "News created successfully!");

            setForm({
                title: "",
                slug: "",
                excerpt: "",
                content: "",
                featuredImageUrl: "",
                metaTitle: "",
                metaDescription: "",
            });

            router.refresh();
        } catch {
            alert("Something went wrong while creating news.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="rounded-xl border bg-white">
            <div className="border-b p-5">
                <div className="flex items-center gap-2">
                    <Plus size={20} className="text-emerald-600" />
                    <h2 className="font-semibold text-gray-900">
                        Create News
                    </h2>
                </div>

                <p className="mt-1 text-sm text-gray-500">
                    Add a new news article to the HSJA website.
                </p>
            </div>

            <div className="space-y-5 p-5">
                <div className="grid gap-5 md:grid-cols-2">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            News Title *
                        </label>
                        <Input
                            type="text"
                            value={form.title}
                            onChange={(e) => handleTitleChange(e.target.value)}
                            placeholder="Enter news title"
                            className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-emerald-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            URL Slug *
                        </label>
                        <Input
                            type="text"
                            value={form.slug}
                            onChange={(e) =>
                                setForm((prev) => ({
                                    ...prev,
                                    slug: e.target.value
                                        .toLowerCase()
                                        .trim()
                                        .replace(/[^a-z0-9-]+/g, "-")
                                        .replace(/-+/g, "-")
                                        .replace(/^-|-$/g, ""),
                                }))
                            }
                            placeholder="news-url-slug"
                            className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-emerald-500"
                        />
                        <p className="mt-1 text-xs text-gray-400">
                            Example: /news/annual-function-2026
                        </p>
                    </div>
                </div>

                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                        Short Description
                    </label>
                    <Textarea
                        value={form.excerpt}
                        onChange={(e) =>
                            setForm((prev) => ({
                                ...prev,
                                excerpt: e.target.value,
                            }))
                        }
                        rows={3}
                        placeholder="Write a short news summary..."
                        className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                </div>

                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                        Full News Content *
                    </label>
                    <Textarea
                        value={form.content}
                        onChange={(e) =>
                            setForm((prev) => ({
                                ...prev,
                                content: e.target.value,
                            }))
                        }
                        rows={8}
                        placeholder="Write complete news article..."
                        className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                </div>

                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                        Featured Image URL
                    </label>
                    <Input
                        type="url"
                        value={form.featuredImageUrl}
                        onChange={(e) =>
                            setForm((prev) => ({
                                ...prev,
                                featuredImageUrl: e.target.value,
                            }))
                        }
                        placeholder="https://example.com/image.jpg"
                        className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                </div>

                <div className="border-t pt-5">
                    <h3 className="mb-4 font-semibold text-gray-900">
                        SEO Settings
                    </h3>

                    <div className="space-y-4">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Meta Title
                            </label>
                            <Input
                                type="text"
                                value={form.metaTitle}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        metaTitle: e.target.value,
                                    }))
                                }
                                placeholder="SEO title"
                                className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-emerald-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Meta Description
                            </label>
                            <Textarea
                                value={form.metaDescription}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        metaDescription: e.target.value,
                                    }))
                                }
                                rows={3}
                                placeholder="SEO description"
                                className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-emerald-500"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap justify-end gap-3 border-t pt-5">
                    <Button
                        type="button"
                        onClick={() => handleSubmit(false)}
                        disabled={loading}
                        className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
                    >
                        <Save size={16} />
                        {loading ? "Saving..." : "Save as Draft"}
                    </Button>

                    <Button
                        type="button"
                        onClick={() => handleSubmit(true)}
                        disabled={loading}
                        className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                        <Send size={16} />
                        {loading ? "Saving..." : "Publish News"}
                    </Button>
                </div>
            </div>
        </div>
    );
}
