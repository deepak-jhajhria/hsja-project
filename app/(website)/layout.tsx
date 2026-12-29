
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
      <a href="#hsja-main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:font-bold focus:text-primary focus:shadow-xl">
        Skip to main content
      </a>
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

      <div id="hsja-main-content" tabIndex={-1} className="flex-1 scroll-mt-24 outline-none">{children}</div>

      <Suspense fallback={<WebsiteFooter/>}><ManagedFooter/></Suspense>
    </div>
  );
}
