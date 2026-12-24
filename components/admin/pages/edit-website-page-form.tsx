
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, X } from "lucide-react";

type WebsitePage = {
    id: string;
    title: string;
    slug: string;
    content: string;
    metaTitle: string | null;
    metaDescription: string | null;
    isPublished: boolean;
};

export function EditWebsitePageForm({
    page,
}: {
    page: WebsitePage;
}) {
    const router = useRouter();

    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const [form, setForm] = useState({
        title: page.title,
        slug: page.slug,
        content: page.content,
        metaTitle: page.metaTitle || "",
        metaDescription: page.metaDescription || "",
        isPublished: page.isPublished,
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

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            const response = await fetch(`/api/website-pages/${page.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(form),
            });

            const result = await response.json();

            if (!response.ok) {
                setMessage(result.message || "Unable to update page");
                return;
            }

            setOpen(false);
            router.refresh();
        } catch {
            setMessage("Something went wrong");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <button
                type="button"
                onClick={() => {
                    setOpen(!open);
                    setMessage("");
                }}
                className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
            >
                {open ? <X size={16} /> : <Pencil size={16} />}
                {open ? "Close" : "Edit"}
            </button>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6">
                        <div className="mb-5 flex items-center justify-between">
                            <h2 className="text-lg font-semibold">
                                Edit Website Page
                            </h2>

                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="rounded-lg p-2 hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {message && (
                            <p className="mb-4 text-sm text-red-600">
                                {message}
                            </p>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Page Title *
                                </label>
                                <input
                                    required
                                    value={form.title}
                                    onChange={(e) => handleTitleChange(e.target.value)}
                                    className="w-full rounded-lg border px-3 py-2"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Page Slug *
                                </label>
                                <input
                                    required
                                    value={form.slug}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            slug: e.target.value
                                                .toLowerCase()
                                                .replace(/[^a-z0-9-]/g, "-"),
                                        })
                                    }
                                    className="w-full rounded-lg border px-3 py-2"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Page Content *
                                </label>
                                <textarea
                                    required
                                    rows={8}
                                    value={form.content}
                                    onChange={(e) =>
                                        setForm({ ...form, content: e.target.value })
                                    }
                                    className="w-full rounded-lg border px-3 py-2"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    SEO Meta Title
                                </label>
                                <input
                                    value={form.metaTitle}
                                    onChange={(e) =>
                                        setForm({ ...form, metaTitle: e.target.value })
                                    }
                                    className="w-full rounded-lg border px-3 py-2"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    SEO Meta Description
                                </label>
                                <textarea
                                    rows={3}
                                    value={form.metaDescription}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            metaDescription: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-lg border px-3 py-2"
                                />
                            </div>

                            <label className="flex items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    checked={form.isPublished}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            isPublished: e.target.checked,
                                        })
                                    }
                                />
                                Published
                            </label>

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="rounded-lg border px-4 py-2 text-sm"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
                                >
                                    {loading ? "Updating..." : "Update Page"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
