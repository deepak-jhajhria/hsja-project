import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { requireBranchAccess } from "@/lib/auth/branch-access";
import { PortalShell } from "@/components/portal/portal-shell";

export const metadata: Metadata = { robots: { index: false, follow: false } };

async function Protected({ children }: { children: React.ReactNode }) {
  await connection();
  await requireBranchAccess("TEACHER");
  return <PortalShell role="TEACHER">{children}</PortalShell>;
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<p className="p-8 text-sm text-muted-foreground">Loading teacher workspace…</p>}><Protected>{children}</Protected></Suspense>;
}
