
import type { Metadata } from "next";
import { brandTitle, brandDescription, brandName, brandIcon, googleVerification } from "@/lib/brand-seo";
import { indexingEnabled, httpsOrigin } from "@/lib/deployment-policy";
import { Inter, Noto_Sans_Devanagari, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import {PwaRegistration} from "@/components/portal/pwa-registration";
import { AppProviders } from "@/components/providers/app-providers";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const notoSansDevanagari = Noto_Sans_Devanagari({
  variable: "--font-hindi",
  subsets: ["devanagari"],
  display: "swap",
});

const configuredSite = process.env.NEXT_PUBLIC_SITE_URL;
function metadataOrigin(value:string|undefined){
  const https=httpsOrigin(value);if(https)return https;
  try{if(value&&/^http:\/\/localhost(?::[0-9]+)?\/?$/.test(value))return new URL(value).origin;}catch{/* Invalid local URL: use development default. */}
  return "http://localhost:3000";
}
const siteUrl=metadataOrigin(configuredSite);
const google = googleVerification(process.env.HSJA_GOOGLE_SITE_VERIFICATION);

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {default: brandTitle, template: "%s | HSJA"},
  description: brandDescription,
  applicationName: brandName,
  authors: [{name: "HSJA HINDWAN SEVA JYOTI ASSOCIATION"}],
  openGraph: {type: "website",locale:"en_IN",siteName:brandName,title:brandTitle,description:brandDescription,images:[{url:brandIcon,alt:brandName}]},
  twitter: {card:"summary",title:brandTitle,description:brandDescription,images:[brandIcon]},
  ...(google ? {verification:{google}} : {}),
  robots: {index:indexingEnabled(process.env),follow:indexingEnabled(process.env)},
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "h-full",
        "antialiased",
        inter.variable,
        notoSansDevanagari.variable,
        "font-sans",
        jetbrainsMono.variable
      )}
    >
      <body className="flex min-h-full flex-col">
        <AppProviders>{children}</AppProviders>
        <PwaRegistration/>
      </body>
    </html>
  );
}
