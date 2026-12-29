
import { Suspense } from "react";
import {connection} from "next/server";
import {loadWebsiteLogo} from "@/lib/load-website-logo";
import {loadWebsitePresentation} from "@/lib/load-website-presentation";
import { WebsiteHeader } from "@/components/website/header";
import { WebsiteFooter } from "@/components/website/footer";

async function ManagedHeader(){await connection();const [presentation,logoUrl]=await Promise.all([loadWebsitePresentation(),loadWebsiteLogo()]);return <WebsiteHeader navigation={presentation.navigation} logoUrl={logoUrl}/>;}
async function ManagedFooter(){await connection();const [presentation,logoUrl]=await Promise.all([loadWebsitePresentation(),loadWebsiteLogo()]);return <WebsiteFooter presentation={presentation} logoUrl={logoUrl}/>;}

export default function WebsiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="hsja-site-shell flex min-h-screen flex-col">
      <Suspense
        fallback={
          <header
            className="sticky top-0 z-50 min-h-19.5 border-b border-border bg-white"
            aria-label="Loading navigation"
          />
        }
      >
        <ManagedHeader />
      </Suspense>

      <div className="flex-1">{children}</div>

      <Suspense fallback={<WebsiteFooter/>}><ManagedFooter/></Suspense>
    </div>
  );
}
