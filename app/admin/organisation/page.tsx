import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOrganizationRole } from "@/lib/auth/permissions";
import { OrganisationForm } from "@/components/admin/organisation-form";
import { PageHeader } from "@/components/shared/page-header";

async function Content() {
  await connection();
  const { organizationId } = await requireOrganizationRole(["SUPER_ADMIN", "CENTRAL_ADMIN"], "ORGANISATION");
  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: organizationId },
    select: {
      name: true, registeredName: true, email: true, phone: true, address: true,
      city: true, state: true, postalCode: true, publicContactApproved: true,
    },
  });

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <PageHeader
        eyebrow="Organisation"
        title="Organisation settings"
        description="Manage official organisation details and control which contact information may appear publicly."
      />
      <OrganisationForm
        values={{
          name: org.name, registeredName: org.registeredName, email: org.email,
          phone: org.phone, address: org.address, city: org.city,
          state: org.state, postalCode: org.postalCode,
        }}
        publicContactApproved={org.publicContactApproved}
      />
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<p className="p-4 text-sm text-muted-foreground">Loading organisation settings…</p>}>
      <Content />
    </Suspense>
  );
}
