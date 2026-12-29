"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { centralAccessLabels, type centralAccessKind } from "@/lib/auth/admin-role-label";
import { Alert, Badge, Button, Card, CardContent } from "@/components/ui";

type User = {
  id: string;
  name: string;
  email: string | null;
  central: boolean;
  superAdmin: boolean;
  access: ReturnType<typeof centralAccessKind>;
};

export function RoleEditor({ users }: { users: User[] }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function change(userId: string, grant: boolean, preset?: "FULL" | "NGO_ONLY") {
    const prompt = !grant
      ? "Revoke central administration access?"
      : preset === "NGO_ONLY"
        ? "Grant NGO-only central access? Existing branch roles remain unchanged."
        : "Grant full central administration access to this user?";
    if (!window.confirm(prompt)) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, grant, preset }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Role update failed.");
      setMessage("Role updated successfully.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Role update failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      {message && <Alert role="status" variant="default">{message}</Alert>}
      {users.map((user) => (
        <Card key={user.id}>
          <CardContent className="flex flex-col gap-4 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-1">
              <strong className="block">{user.name}</strong>
              <p className="break-all text-sm text-muted-foreground">{user.email || "No email"}</p>
              <Badge variant={user.superAdmin ? "default" : user.central ? "secondary" : "outline"}>
                {user.superAdmin ? "Super Admin" : user.central ? centralAccessLabels[user.access] : "Staff / branch member"}
              </Badge>
            </div>
            {user.superAdmin ? (
              <p className="text-sm text-muted-foreground">Super Admin access is not changed here.</p>
            ) : user.central ? (
              <div className="flex flex-wrap gap-2">
                <Button render={<Link href="/admin/action-permissions" />} variant="outline" size="sm">Edit grants</Button>
                <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => void change(user.id, false)}>
                  {user.access === "NGO_ONLY" ? "Revoke NGO Admin access" : "Revoke central role"}
                </Button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => void change(user.id, true, "NGO_ONLY")}>Grant NGO-only role</Button>
                <Button type="button" size="sm" disabled={busy} onClick={() => void change(user.id, true, "FULL")}>Grant full central role</Button>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
      {!users.length && <Alert variant="default">No eligible users.</Alert>}
    </div>
  );
}
