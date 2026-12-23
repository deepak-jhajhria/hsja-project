
import { Suspense } from "react";

import { WebsiteHeader } from "@/components/website/header";
import { WebsiteFooter } from "@/components/website/footer";

export default function WebsiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense
        fallback={
          <header
            className="sticky top-0 z-50 min-h-19.5 border-b border-[#E4E8E5] bg-white"
            aria-label="Loading navigation"
          />
        }
      >
        <WebsiteHeader />
      </Suspense>

      <div className="flex-1">{children}</div>

      <WebsiteFooter />
    </div>
  );
}
