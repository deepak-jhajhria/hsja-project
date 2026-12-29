
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Textarea } from "@/components/ui";

type NewsData = {
    id: string;
    title: string;
    slug: string;
    excerpt: string | null;
    content: string;
    featuredImageUrl: string | null;
    metaTitle: string | null;
    metaDescription: string | null;
    isPublished: boolean;
};

export function EditNewsForm({ news }: { news: NewsData }) {
    const router = useRouter();

    const [formData, setFormData] = useState({
        title: news.title,
        slug: news.slug,
        excerpt: news.excerpt || "",
        content: news.content,
        featuredImageUrl: news.featuredImageUrl || "",
        metaTitle: news.metaTitle || "",
        metaDescription: news.metaDescription || "",
        isPublished: news.isPublished,
    });

    const [loading, setLoading] = useState(false);

    function handleChange(
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement
        >
    ) {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
            ...(name === "title" && {
                slug: value
                    .toLowerCase()
                    .trim()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, ""),
            }),
        }));
    }

    async function handleSubmit(
        e: React.FormEvent<HTMLFormElement>
    ) {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await fetch(`/api/news/${news.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(formData),
            });

            const result = await response.json();

            if (!response.ok) {
                alert(result.message || "Failed to update news");
                return;
            }

            alert("News updated successfully!");
            router.refresh();
        } catch (error) {
            console.error("News update error:", error);
            alert("Something went wrong");
        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="mb-1 block text-sm font-medium">
                    News Title
                </label>
                <Input
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    minLength={3}
                    maxLength={200}
                    className="w-full rounded-lg border px-3 py-2"
                />
            </div>

            <div>
                <label className="mb-1 block text-sm font-medium">
                    URL Slug
                </label>
                <Input
                    name="slug"
                    value={formData.slug}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border px-3 py-2"
                />
            </div>

            <div>
                <label className="mb-1 block text-sm font-medium">
                    Short Description
                </label>
                <Textarea
                    name="excerpt"
                    value={formData.excerpt}
                    onChange={handleChange}
                    maxLength={1000}
                    rows={3}
                    className="w-full rounded-lg border px-3 py-2"
                />
            </div>

            <div>
                <label className="mb-1 block text-sm font-medium">
                    Full News Content
                </label>
                <Textarea
                    name="content"
                    value={formData.content}
                    onChange={handleChange}
                    required
                    rows={8}
                    className="w-full rounded-lg border px-3 py-2"
                />
            </div>

            <div>
                <label className="mb-1 block text-sm font-medium">
                    Featured Image URL
                </label>
                <Input
                    name="featuredImageUrl"
                    type="url"
                    value={formData.featuredImageUrl}
                    onChange={handleChange}
                    className="w-full rounded-lg border px-3 py-2"
                />
            </div>

            <div>
                <label className="mb-1 block text-sm font-medium">
                    Meta Title
                </label>
                <Input
                    name="metaTitle"
                    value={formData.metaTitle}
                    onChange={handleChange}
                    maxLength={200}
                    className="w-full rounded-lg border px-3 py-2"
                />
            </div>

            <div>
                <label className="mb-1 block text-sm font-medium">
                    Meta Description
                </label>
                <Textarea
                    name="metaDescription"
                    value={formData.metaDescription}
                    onChange={handleChange}
                    maxLength={500}
                    rows={3}
                    className="w-full rounded-lg border px-3 py-2"
                />
            </div>

            <label className="flex items-center gap-2">
                <Input
                    type="checkbox"
                    checked={formData.isPublished}
                    onChange={(e) =>
                        setFormData((prev) => ({
                            ...prev,
                            isPublished: e.target.checked,
                        }))
                    }
                />
                <span className="text-sm font-medium">
                    Published
                </span>
            </label>

            <Button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-emerald-600 px-5 py-2 text-white hover:bg-emerald-700 disabled:opacity-50"
            >
                {loading ? "Saving..." : "Save Changes"}
            </Button>
        </form>
    );
}
