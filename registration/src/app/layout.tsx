import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Roboto } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const roboto = Roboto({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-roboto", display: "swap" });
const barlow = Barlow_Condensed({ subsets: ["latin"], weight: ["600"], variable: "--font-barlow", display: "swap" });

export const metadata: Metadata = {
  title: { default: "SAOHP 2027 | 5by5 Register", template: "%s | 5by5 Register" },
  description:
    "Registration, continuing-education credits and QR check-in for a hybrid conference in Saskatoon, run on 5by5 Register.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#222a35", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA" className={`${roboto.variable} ${barlow.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-50 bg-green px-4 py-2 font-medium text-navy focus:not-sr-only focus:absolute focus:left-4 focus:top-3"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
