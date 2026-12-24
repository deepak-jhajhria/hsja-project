
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";

export function WebsitePageForm() {
    const router = useRouter();

    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const [form, setForm] = useState({
        title: "",
        slug: "",
        content: "",
        metaTitle: "",
        metaDescription: "",
        isPublished: false,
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
            const response = await fetch("/api/website-pages", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });

            const result = await response.json();

            if (!response.ok) {
                setMessage(result.message || "Something went wrong");
                return;
            }

            setMessage("Website page created successfully!");

            setForm({
                title: "",
                slug: "",
                content: "",
                metaTitle: "",
                metaDescription: "",
                isPublished: false,
            });

            setOpen(false);
            router.refresh();
        } catch {
            setMessage("Unable to create website page");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="rounded-xl border bg-white p-5">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="font-semibold text-gray-900">
                        Manage Website Content
                    </h2>
                    <p className="text-sm text-gray-500">
                        Add a new page to the HSJA website.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setOpen(!open);
                        setMessage("");
                    }}
                    className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                >
                    {open ? <X size={16} /> : <Plus size={16} />}
                    {open ? "Close" : "Add Page"}
                </button>
            </div>

            {message && (
                <p className="mt-4 text-sm text-emerald-600">{message}</p>
            )}

            {open && (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Page Title *
                        </label>
                        <input
                            required
                            value={form.title}
                            onChange={(e) => handleTitleChange(e.target.value)}
                            className="w-full rounded-lg border px-3 py-2"
                            placeholder="About Us"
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
                                setForm({ ...form, slug: e.target.value })
                            }
                            className="w-full rounded-lg border px-3 py-2"
                            placeholder="about-us"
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
                            placeholder="Write your page content here..."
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
                                setForm({ ...form, metaDescription: e.target.value })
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
                        Publish page immediately
                    </label>

                    <button
                        type="submit"
                        disabled={loading}
                        className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                        {loading ? "Saving..." : "Create Page"}
                    </button>
                </form>
            )}
        </div>
    );
}
