
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";

export function RestoreNewsButton({ id }: { id: string }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    async function handleRestore() {
        const confirmed = window.confirm(
            "Are you sure you want to restore this news as Draft?"
        );

        if (!confirmed) return;

        setLoading(true);

        try {
            const response = await fetch(`/api/news/${id}/restore`, {
                method: "PATCH",
            });

            const result = await response.json();

            if (!response.ok) {
                alert(result.message || "Failed to restore news");
                return;
            }

            alert("News restored successfully as Draft!");
            router.refresh();
        } catch (error) {
            console.error("News restore error:", error);
            alert("Something went wrong");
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
            <RotateCcw className="h-4 w-4" />
            {loading ? "Restoring..." : "Restore"}
        </button>
    );
}
