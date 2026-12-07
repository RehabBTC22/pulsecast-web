"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AudioLines, Image as ImageIcon, Infinity as InfinityIcon, MessagesSquare, Zap } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useUsage } from "@/lib/usage";
import { useWallet } from "@/lib/wallet";
import { SectionHeading } from "../Section";
import { ThreadTab } from "./ThreadTab";
import { VoiceTab } from "./VoiceTab";
import { CardTab } from "./CardTab";

const TABS = [
  { id: "thread", label: "Alpha Thread & X-Post", short: "X Thread", Icon: MessagesSquare },
  { id: "voice", label: "Voiceover & Spaces", short: "Voice", Icon: AudioLines },
  { id: "card", label: "Launch Card PNG", short: "Card", Icon: ImageIcon },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function Studio() {
  const [tab, setTab] = useState<TabId>("thread");
  const usage = useUsage();
  const { tier } = useWallet();

  return (
    <section id="studio" className="mx-auto max-w-7xl scroll-mt-28 px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeading
        eyebrow="LIVE PRODUCT"
        title={
          <>
            The <span className="text-gradient">AI Media Micro-Studio</span>
          </>
        }
        sub="Runs entirely in your browser. No signup, no wallet needed to try it."
      />

      <div className="glass relative rounded-3xl p-2 sm:p-3">
        <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.06] bg-black/20 p-2 sm:flex-row sm:items-center sm:justify-between">
          <div role="tablist" className="grid grid-cols-3 gap-1 sm:flex">
            {TABS.map(({ id, label, short, Icon }) => (
              <button
                key={id}
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`relative flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition sm:px-4 sm:text-sm ${
                  tab === id ? "text-white" : "text-white/50 hover:text-white/80"
                }`}
              >
                {tab === id && (
                  <motion.span
                    layoutId="tab-pill"
                    className="absolute inset-0 rounded-xl border border-white/15 bg-gradient-to-r from-violet/40 to-cyan/25 shadow-[0_0_24px_-6px_rgba(124,58,237,0.8)]"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <Icon className="relative h-4 w-4" />
                <span className="relative hidden md:inline">{label}</span>
                <span className="relative md:hidden">{short}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center justify-center gap-2 px-2 text-xs">
            {usage.premium ? (
              <span className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-300/20 to-fuchsia-400/20 px-3 py-1.5 font-bold text-amber-200">
                <InfinityIcon className="h-3.5 w-3.5" /> {tier === "syndicate" ? "ALPHA SYNDICATE" : "PRO CREATOR"} · UNLIMITED
              </span>
            ) : (
              <span className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 font-semibold text-white/70">
                <Zap className="h-3.5 w-3.5 text-cyan" />
                Free demo
                <span className="font-mono text-white">
                  {usage.remaining}/{siteConfig.freeDailyLimit}
                </span>
                left today
              </span>
            )}
          </div>
        </div>

        <div className="p-3 pt-6 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="relative"
            >
              {tab === "thread" && <ThreadTab />}
              {tab === "voice" && <VoiceTab />}
              {tab === "card" && <CardTab />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
