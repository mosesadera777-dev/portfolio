import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { DESCRIPTION, GITHUB, SITE_URL, TITLE } from "@/lib/site";
import { EMAIL } from "@/lib/contact";
import "./globals.css";

const wide = localFont({ src: "../fonts/adera-wide.woff2", weight: "400 700", variable: "--font-wide", display: "swap", adjustFontFallback: "Arial" });
const read = localFont({ src: "../fonts/newsreader-text.woff2", weight: "400 600", variable: "--font-read", display: "swap", adjustFontFallback: "Times New Roman" });

/** Share images need a full address, so this is only announced once NEXT_PUBLIC_SITE_URL is set. */
const SHARE_IMAGE = { url: "/share.png", width: 1200, height: 630, alt: "The headline I build software that has to work live, beside a 3D chart of football scores drawn in green points" };

export const metadata: Metadata = {
  ...(SITE_URL ? { metadataBase: new URL(SITE_URL), alternates: { canonical: "/" } } : {}),
  title: TITLE,
  description: DESCRIPTION,
  authors: [{ name: "Moses Adera", url: GITHUB }],
  openGraph: { type: "website", title: TITLE, description: DESCRIPTION, siteName: "Moses Adera", locale: "en", ...(SITE_URL ? { url: "/", images: [SHARE_IMAGE] } : {}) },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export const viewport: Viewport = { themeColor: "#121517", colorScheme: "dark" };

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Moses Adera",
  jobTitle: "Web developer",
  email: `mailto:${EMAIL}`,
  sameAs: [GITHUB],
  ...(SITE_URL ? { url: SITE_URL } : {}),
};

/** Runs before first paint. Phones skip the hero entrance so the headline is readable immediately. */
const introScript = `if(matchMedia("(min-width:861px) and (prefers-reduced-motion:no-preference)").matches&&!location.hash)document.documentElement.classList.add("intro")`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${wide.variable} ${read.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      </body>
    </html>
  );
}
