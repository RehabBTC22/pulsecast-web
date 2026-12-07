import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { siteConfig } from "@/config/site";
import { WalletProvider } from "@/lib/wallet";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  title: `${siteConfig.name} — ${siteConfig.ticker} | Token-Gated AI Media Studio`,
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: ["PULSECAST", "PULSE", "Solana", "Pump.fun", "AI", "crypto", "X thread generator", "PnL card"],
  openGraph: {
    title: `${siteConfig.name} (${siteConfig.ticker})`,
    description: siteConfig.description,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} (${siteConfig.ticker})`,
    description: siteConfig.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#05050A",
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
