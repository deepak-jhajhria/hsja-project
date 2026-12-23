
import type { Metadata } from "next";
import { Inter, Noto_Sans_Devanagari, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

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

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://example.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "HSJA | Hindwan Seva Jyoti Association",
    template: "%s | HSJA",
  },

  description:
    "Official website of HSJA Hindwan Sewa Jyoti Association, a Section 8 Company based in Haryana. Learn about the organisation, its work and Computer Training Programme.",

  keywords: [
    "HSJA",
    "Hindwan Seva Jyoti Association",
    "Section 8 Company Haryana",
    "Computer Training Hisar",
    "Computer Education Haryana",
    "Skill Development",
    "Hindwan Sewa Jyoti Association",
    "Educational Organisation Hisar",
  ],

  authors: [
    {
      name: "HSJA HINDWAN SEVA JYOTI ASSOCIATION",
    },
  ],

  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "HSJA HINDWAN SEVA JYOTI ASSOCIATION",
    title: "HSJA | Hindwan Seva Jyoti Association",
    description:
      "Education, computer training, skill development and community welfare initiatives in Haryana, India.",
    url: "/",
  },

  twitter: {
    card: "summary",
    title: "HSJA | Hindwan Seva Jyoti Association",
    description:
      "Education, computer training and skill development initiatives in Haryana, India.",
  },

  robots: {
    index: true,
    follow: true,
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
      </body>
    </html>
  );
}
