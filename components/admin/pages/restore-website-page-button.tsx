
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";

export function RestoreWebsitePageButton({
    pageId,
}: {
    pageId: string;
}) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    async function handleRestore() {
        const confirmed = window.confirm(
            "Are you sure you want to restore this website page?"
        );

        if (!confirmed) return;

        setLoading(true);

        try {
            const response = await fetch(
                `/api/website-pages/${pageId}/restore`,
                {
                    method: "PATCH",
                }
            );

            const result = await response.json();

            if (!response.ok) {
                alert(result.message || "Failed to restore page");
                return;
            }

            alert("Website page restored successfully!");
            router.refresh();
        } catch {
            alert("Something went wrong while restoring the page");
        } finally {
            setLoading(false);
        }
    }

    return (
        <button
            type="button"
            onClick={handleRestore}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-green-200 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-50 disabled:opacity-50"
        >
            <RotateCcw size={16} />
            {loading ? "Restoring..." : "Restore"}
        </button>
    );
}
