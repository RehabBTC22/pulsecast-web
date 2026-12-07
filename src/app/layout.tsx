import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { siteConfig } from "@/config/site";
import { WalletProvider } from "@/lib/wallet";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

/** Absolute base for OG/Twitter image URLs (Vercel sets VERCEL_PROJECT_PRODUCTION_URL automatically). */
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${siteConfig.name} — ${siteConfig.ticker} | Token-Gated AI Media Studio`,
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: ["PULSECAST", "PULSE", "Solana", "Pump.fun", "AI", "crypto", "X thread generator", "PnL card"],
  openGraph: {
    title: `${siteConfig.name} (${siteConfig.ticker})`,
    description: siteConfig.description,
    type: "website",
    images: [{ url: "/token-image.png", width: 512, height: 512, alt: siteConfig.name }],
  },
  twitter: {
    card: "summary",
    images: ["/token-image.png"],
    title: `${siteConfig.name} (${siteConfig.ticker})`,
    description: siteConfig.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#030307",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${jetbrains.variable}`}>
      <body className="min-h-dvh font-sans">
        <WalletProvider>{children}</WalletProvider>
      </body>
    </html>
  );
}
