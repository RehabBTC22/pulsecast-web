"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { siteConfig, isCaLive } from "@/config/site";
import { SectionHeading } from "./Section";
import { LogoMark } from "./Logo";

const n = (v: number) => v.toLocaleString("en-US");

const FAQS = [
  {
    q: "How does the token-gating work?",
    a: `Connect Phantom or Solflare. The app reads your ${siteConfig.ticker} balance directly from a Solana RPC — nothing is signed or transferred. Holding ${n(siteConfig.gates.pro)}+ unlocks Pro Creator, ${n(siteConfig.gates.syndicate)}+ unlocks Alpha Syndicate. Sell below the threshold and access drops automatically.`,
  },
  {
    q: "Do I need the token to try the studio?",
    a: `No. Explorer mode works instantly with no wallet: ${siteConfig.freeDailyLimit} free generations per day, HD watermarked card exports and the base voice profiles.`,
  },
  {
    q: "Where can I find the contract?",
    a: isCaLive()
      ? `The official CA is ${siteConfig.contractAddress} — always copy it from this site or our official X account.`
      : "The token launches on Pump.fun. The official CA will be published here and on our official X account at launch — ignore any address posted elsewhere.",
  },
  {
    q: "Does the studio need an API key or upload my data?",
    a: "No. Thread drafting, speech synthesis and PNG rendering run in your browser. Inputs are not stored on our servers.",
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-28 px-4 py-16 sm:px-6 sm:py-24">
      <div className="mb-6 flex justify-center">
        <LogoMark className="h-14 w-14 animate-orb" rounded="rounded-full" sizes="56px" />
      </div>
      <SectionHeading eyebrow="FAQ" title="Straight answers" />
      <div className="space-y-3">
        {FAQS.map((f, i) => (
          <div key={f.q} className={`glass overflow-hidden rounded-[22px] transition-shadow duration-300 ${open === i ? "shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_0_40px_-14px_rgba(0,242,254,0.35)]" : ""}`}>
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-bold text-white"
              aria-expanded={open === i}
            >
              {f.q}
              <Plus className={`h-4 w-4 shrink-0 text-cyan transition ${open === i ? "rotate-45" : ""}`} />
            </button>
            <AnimatePresence initial={false}>
              {open === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22 }}
                >
                  <p className="break-words px-5 pb-5 text-sm leading-relaxed text-white/60">{f.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  );
}
