
import type { Metadata } from "next";
import { Inter, Noto_Sans_Devanagari, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import {PwaRegistration} from "@/components/portal/pwa-registration";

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

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "HSJA | Hindwan Sewa Jyoti Association",
    template: "%s | HSJA",
  },

  description:
    "Official website of Hindwan Sewa Jyoti Association (HSJA), Hisar, Haryana. Explore community welfare, social awareness, rural development, learning and opportunities to participate.",

  keywords: [
    "HSJA",
    "Hindwan Sewa Jyoti Association",
    "Section 8 Company Haryana",
    "Computer Training Hisar",
    "Computer Education Haryana",
    "Skill Development",
    "Hindwan Sewa Jyoti Association",
    "Educational Organisation Hisar",
  ],

  authors: [
    {
      name: "HSJA HINDWAN SEWA JYOTI ASSOCIATION",
    },
  ],

  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "HSJA HINDWAN SEWA JYOTI ASSOCIATION",
    title: "HSJA | Hindwan Sewa Jyoti Association",
    description:
      "Community welfare, rural development, social awareness, education and community participation in Haryana, India.",
    url: "/",
  },

  twitter: {
    card: "summary",
    title: "HSJA | Hindwan Sewa Jyoti Association",
    description:
      "Community development, social welfare, education and participation in Haryana, India.",
  },

  robots: {
    index: Boolean(process.env.NEXT_PUBLIC_SITE_URL),
    follow: Boolean(process.env.NEXT_PUBLIC_SITE_URL),
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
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
        {children}
        <PwaRegistration/>
      </body>
    </html>
  );
}
