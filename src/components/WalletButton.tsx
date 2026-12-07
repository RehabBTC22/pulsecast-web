"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Loader2, LogOut, RefreshCw, Wallet } from "lucide-react";
import { shortAddress, siteConfig } from "@/config/site";
import { WALLETS, useWallet } from "@/lib/wallet";

const fmt = (n: number) =>
  n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : n.toFixed(n < 1 ? 2 : 0);

const TIER_LABEL = { explorer: "Explorer", pro: "Pro Creator", syndicate: "Alpha Syndicate" } as const;

export function WalletButton() {
  const w = useWallet();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const balanceText =
    w.balanceStatus === "no-ca"
      ? "CA soon"
      : w.balanceStatus === "error"
        ? "RPC error"
        : w.balance === null
          ? "…"
          : `${fmt(w.balance)} ${siteConfig.ticker}`;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="relative inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-violet via-deep to-cyan px-3.5 text-sm font-semibold text-white shadow-[0_0_30px_-6px_rgba(124,58,237,0.8)] transition hover:brightness-110 sm:px-4"
      >
        {w.connecting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wallet className="h-4 w-4" />}
        {w.address ? (
          <span className="flex items-center gap-2">
            <span className="font-mono text-xs">{shortAddress(w.address)}</span>
            <span className="hidden rounded-md bg-black/30 px-1.5 py-0.5 font-mono text-[11px] md:inline">{balanceText}</span>
          </span>
        ) : (
          <span>
            <span className="hidden sm:inline">Connect </span>Wallet
          </span>
        )}
        <ChevronDown className="h-3.5 w-3.5 opacity-70" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="glass absolute right-0 z-50 mt-2 w-72 rounded-2xl bg-[#0b0b16]/90 p-3"
          >
            {w.address ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                  <div className="text-[11px] uppercase tracking-widest text-white/40">{w.walletName}</div>
                  <div className="mt-1 break-all font-mono text-xs text-white/90">{w.address}</div>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 p-3">
                  <div>
                    <div className="text-[11px] uppercase tracking-widest text-white/40">{siteConfig.ticker} balance</div>
                    <div className="mt-0.5 font-mono text-lg font-semibold text-white">{balanceText}</div>
                  </div>
                  <button
                    onClick={() => void w.refreshBalance()}
                    className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/60 hover:text-white"
                    aria-label="Refresh balance"
                  >
                    <RefreshCw className={`h-4 w-4 ${w.balanceStatus === "loading" ? "animate-spin" : ""}`} />
                  </button>
                </div>
                <div className="flex items-center justify-between px-1 text-xs">
                  <span className="text-white/50">Access tier</span>
                  <span className="rounded-full bg-violet/20 px-2 py-0.5 font-semibold text-violet-200">{TIER_LABEL[w.tier]}</span>
                </div>
                {w.balanceStatus === "error" && (
                  <p className="px-1 text-[11px] leading-snug text-amber-300/80">
                    RPC request failed. Set NEXT_PUBLIC_SOLANA_RPC_URL to a dedicated endpoint.
                  </p>
                )}
                <button
                  onClick={() => {
                    void w.disconnect();
                    setOpen(false);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-2 text-sm text-white/70 hover:border-rose-400/40 hover:text-rose-300"
                >
                  <LogOut className="h-4 w-4" /> Disconnect
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="px-1 pb-1 text-xs text-white/50">Connect a Solana wallet to unlock {siteConfig.ticker} tiers</div>
                {WALLETS.map(({ name }) => (
                  <button
                    key={name}
                    onClick={async () => {
                      await w.connect(name);
                      setOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm font-medium text-white transition hover:border-violet/50 hover:bg-violet/10"
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`grid h-7 w-7 place-items-center rounded-lg text-xs font-bold ${
                          name === "Phantom" ? "bg-[#AB9FF2] text-[#1c1340]" : "bg-[#FC7227] text-white"
                        }`}
                      >
                        {name[0]}
                      </span>
                      {name}
                    </span>
                    <span className="text-[11px] text-white/40">{w.installed[name] ? "Detected" : "Install"}</span>
                  </button>
                ))}
                {w.error && <p className="px-1 text-[11px] text-amber-300/80">{w.error}</p>}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
