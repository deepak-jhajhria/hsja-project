
"use client";

import { useState } from "react";

export function CategoryForm() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function handleNameChange(value: string) {
    setName(value);

    setSlug(
      value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
    );
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/course-categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, slug }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.message || "Category creation failed");
        return;
      }

      setName("");
      setSlug("");
      setMessage("Category created successfully!");
      setOpen(false);
      window.location.reload();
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
        onClick={() => setOpen(!open)}
        className="rounded-lg border border-emerald-600 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
      >
        + Add Category
      </button>

      {open && (
        <form
          onSubmit={handleSubmit}
          className="mt-4 space-y-4 rounded-xl border bg-white p-5"
        >
          <h3 className="font-semibold">Create Course Category</h3>

          <input
            required
            minLength={2}
            maxLength={100}
            placeholder="Category Name"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            className="w-full rounded-lg border px-3 py-2"
          />

          <input
            required
            minLength={2}
            maxLength={100}
            pattern="[a-z0-9-]+"
            placeholder="Category Slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="w-full rounded-lg border px-3 py-2"
          />

          <p className="text-xs text-gray-500">
            Slug is generated automatically. You can edit it if needed.
          </p>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-emerald-600 px-5 py-2 text-white disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Category"}
            </button>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg border px-5 py-2"
            >
              Cancel
            </button>
          </div>

          {message && (
            <p className="text-sm text-red-600">{message}</p>
          )}
        </form>
      )}
    </div>
  );
}
