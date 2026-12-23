
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Archive } from "lucide-react";

export function ArchiveWebsitePageButton({
    pageId,
}: {
    pageId: string;
}) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    async function handleArchive() {
        const confirmed = window.confirm(
            "Are you sure you want to archive this page? It will no longer be visible on the public website."
        );

        if (!confirmed) return;

        setLoading(true);

        try {
            const response = await fetch(
                `/api/website-pages/${pageId}/archive`,
                {
                    method: "PATCH",
                }
            );

            const result = await response.json();

            if (!response.ok) {
                alert(result.message || "Failed to archive page");
                return;
            }

            alert("Website page archived successfully!");
            router.refresh();
        } catch {
            alert("Something went wrong while archiving the page");
        } finally {
            setLoading(false);
        }
    }

    return (
        <button
            type="button"
            onClick={handleArchive}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
        >
            <Archive size={16} />
            {loading ? "Archiving..." : "Archive"}
        </button>
    );
}
