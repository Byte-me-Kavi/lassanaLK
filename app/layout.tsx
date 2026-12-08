import type { Metadata, Viewport } from "next";
import { SEO_COPY, SITE_URL } from "@/lib/seo";
import { Inter, Inter_Tight, Great_Vibes, Geist_Mono } from "next/font/google";
import "./globals.css";

// Body font — clean, highly readable
const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

// Heading font — tighter cut of the same family for a crisp, modern look
const interTight = Inter_Tight({
  variable: "--font-heading-face",
  subsets: ["latin"],
  display: "swap",
});

// Script font — only used to preview engraved names on pendants
const greatVibes = Great_Vibes({
  variable: "--font-script",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
});

// Mono font — for admin code/data display
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SEO_COPY.defaultTitle,
    template: "%s | Kandyan Arts",
  },
  description: SEO_COPY.description,
  applicationName: "Kandyan Arts",
  keywords: SEO_COPY.keywords,
  authors: [{ name: "Kandyan Arts" }],
  creator: "Kandyan Arts",
  publisher: "Kandyan Arts",
  category: "shopping",
  alternates: { canonical: "/" },
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    locale: "en_LK",
    siteName: "Kandyan Arts",
    url: "/",
    title: SEO_COPY.defaultTitle,
    description: SEO_COPY.description,
  },
  twitter: {
    card: "summary_large_image",
    title: SEO_COPY.defaultTitle,
    description: SEO_COPY.description,
  },
  // Set GOOGLE_SITE_VERIFICATION / BING_SITE_VERIFICATION to the codes from Search Console / Bing Webmaster Tools
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#0A2A1F",
  width: "device-width",
  initialScale: 1,
};

import { Toaster } from "@/components/ui/toast";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-LK"
      className={`${inter.variable} ${interTight.variable} ${greatVibes.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
