
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Archive } from "lucide-react";

export function ArchiveNewsButton({ id }: { id: string }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    async function handleArchive() {
        const confirmed = window.confirm(
            "Are you sure you want to archive this news?"
        );

        if (!confirmed) return;

        setLoading(true);

        try {
            const response = await fetch(`/api/news/${id}/archive`, {
                method: "PATCH",
            });

            const result = await response.json();

            if (!response.ok) {
                alert(result.message || "Failed to archive news");
                return;
            }

            alert("News archived successfully!");
            router.refresh();
        } catch (error) {
            console.error("News archive error:", error);
            alert("Something went wrong");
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
            <Archive className="h-4 w-4" />
            {loading ? "Archiving..." : "Archive"}
        </button>
    );
}
