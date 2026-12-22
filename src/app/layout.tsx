import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Moses Adera | Developer Portfolio",
  description:
    "Portfolio of Moses Adera: web projects, skills, and an interactive 3D avatar. Featuring Atlas Radio, a free global live radio directory.",
};

export const viewport: Viewport = {
  themeColor: "#050816",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
