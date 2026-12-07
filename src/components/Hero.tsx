"use client";

import { motion } from "framer-motion";
import { ArrowDown, Flame, Layers, ShieldCheck, Sparkles, Users } from "lucide-react";
import { buyUrl, siteConfig } from "@/config/site";
import { useUsage } from "@/lib/usage";
import { useWallet } from "@/lib/wallet";
import { PumpIcon } from "./BrandIcons";
import { LogoMark } from "./Logo";

const k = (n: number) => (n >= 1e6 ? `${n / 1e6}M` : n >= 1e3 ? `${n / 1e3}K` : String(n));

export function Hero() {
  const { total } = useUsage();
  const { tier, address } = useWallet();

  const stats = [
    {
      Icon: Layers,
      label: "Media generated",
      value: total.toLocaleString("en-US"),
      sub: "live · this device",
      live: true,
    },
    {
      Icon: Users,
      label: "Holder access",
      value: address ? (tier === "explorer" ? "Explorer" : tier === "pro" ? "Pro" : "Syndicate") : `${k(siteConfig.gates.pro)}+`,
      sub: address ? "your live tier" : `${siteConfig.ticker} unlocks Pro`,
    },
    { Icon: ShieldCheck, label: "Team allocation", value: "0%", sub: "100% fair launch" },
    { Icon: Flame, label: "Buyback flywheel", value: "Public", sub: "on-chain treasury" },
  ];

  return (
    <section id="top" className="relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pt-24">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-4xl text-center"
      >
        <div className="relative mx-auto mb-8 h-24 w-24 sm:h-28 sm:w-28">
          <div aria-hidden className="absolute -inset-8 rounded-full bg-[radial-gradient(circle,rgba(0,242,254,0.35),rgba(124,58,237,0.25)_45%,transparent_70%)] blur-2xl" />
          <LogoMark className="h-full w-full animate-orb" rounded="rounded-full" priority sizes="112px" />
        </div>
        <div className="glass mb-6 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white/70">
          <Sparkles className="h-3.5 w-3.5 text-cyan" />
          Token-gated AI media & alpha micro-studio on {siteConfig.network}
        </div>
        <h1 className="text-[2.4rem] font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl">
          Turn Market Alpha Into{" "}
          <span className="text-gradient animate-shine">Studio-Grade Media</span> in Seconds.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/60 sm:text-lg">
          Draft X threads, voice your Spaces intros with AI narration and export glassmorphic launch cards — right in
          your browser, no signup. Hold <span className="font-mono text-white/90">{siteConfig.ticker}</span> to unlock
          unlimited generations, watermark-free 4K exports and premium themes.
        </p>

        <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <a
            href="#studio"
            className="group glass glass-hover inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-7 py-4 text-base font-bold text-white"
          >
            Open Live Studio
            <ArrowDown className="h-4 w-4 text-cyan transition group-hover:translate-y-0.5" />
          </a>
          <a
            href={buyUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-plasma inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-7 py-4 text-base font-bold"
          >
            <PumpIcon className="h-5 w-5" />
            Buy {siteConfig.ticker} on Pump.fun
          </a>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="mt-14 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        {stats.map(({ Icon, label, value, sub, live }) => (
          <div key={label} className="glass glass-hover rounded-[24px] p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <Icon className="h-4 w-4 text-cyan" />
              {live && (
                <span className="flex items-center gap-1 text-[10px] font-bold tracking-widest text-emerald-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> LIVE
                </span>
              )}
            </div>
            <div className="mt-3 font-mono text-2xl font-bold text-white sm:text-3xl">{value}</div>
            <div className="mt-1 text-xs font-semibold text-white/70 sm:text-sm">{label}</div>
            <div className="text-[11px] text-white/40">{sub}</div>
          </div>
        ))}
      </motion.div>
    </section>
  );
}
