import type { Metadata, Viewport } from "next";
import { Noto_Sans_Thai } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import AppInit from "@/components/AppInit";

// Noto Sans Thai per DESIGN.md §2 — one family for Thai and Latin. Numbers
// that sit in columns use tabular-nums (.tnum) instead of a separate mono face.
const notoThai = Noto_Sans_Thai({
  variable: "--font-noto-thai",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ทวน — Spaced Repetition",
  description: "ระบบทบทวนแบบเว้นระยะ เตรียมสอบ TGAT/TPAT และ A-Level",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png", // iOS ignores SVG manifest icons
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "ทวน",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1, // prevent iOS zoom-on-input
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#121316" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      className={`${notoThai.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AppInit />
        <main className="flex-1 w-full max-w-lg mx-auto px-4 pt-6 pb-28">
          {children}
        </main>
        <BottomNav />
      </body>
    </html>
  );
}
