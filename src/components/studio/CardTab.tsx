"use client";

import { useEffect, useRef, useState } from "react";
import { Crown, Download, ImagePlus, Loader2, Lock, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { CARD_THEMES, computeGain, drawCard, type CardTheme } from "@/lib/card-renderer";
import { downloadBlob } from "@/lib/clipboard";
import { useUsage } from "@/lib/usage";
import { useWallet } from "@/lib/wallet";
import { Label, LimitNotice, ProBadge, primaryBtn } from "./shared";

function useCanvasFonts() {
  const monoRef = useRef<HTMLSpanElement>(null);
  const [fonts, setFonts] = useState({ sans: "sans-serif", mono: "monospace" });
  useEffect(() => {
    let alive = true;
    document.fonts.ready.then(() => {
      if (!alive) return;
      setFonts({
        sans: getComputedStyle(document.body).fontFamily || "sans-serif",
        mono: (monoRef.current && getComputedStyle(monoRef.current).fontFamily) || "monospace",
      });
    });
    return () => {
      alive = false;
    };
  }, []);
  return { fonts, monoRef };
}

export function CardTab() {
  const usage = useUsage();
  const { tier } = useWallet();
  const syndicate = tier === "syndicate";
  const { fonts, monoRef } = useCanvasFonts();
  const [brandMark, setBrandMark] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    const img = new Image();
    img.onload = () => setBrandMark(img);
    img.src = "/token-image.png";
  }, []);

  const [coin, setCoin] = useState("Pulsecast AI");
  const [ticker, setTicker] = useState("PULSE");
  const [entry, setEntry] = useState("$42K");
  const [current, setCurrent] = useState("$1.2M");
  const [gainOverride, setGainOverride] = useState("");
  const [message, setMessage] = useState("Called it early. Studio-grade alpha, minted in seconds.");
  const [theme, setTheme] = useState<CardTheme>("obsidian");
  const [logo, setLogo] = useState<HTMLImageElement | null>(null);
  const [exporting, setExporting] = useState(false);
  const [blocked, setBlocked] = useState(false);

  const previewRef = useRef<HTMLCanvasElement>(null);
  const autoGain = computeGain(entry, current);

  // Downgrade premium theme if wallet tier drops.
  useEffect(() => {
    if (!usage.premium && CARD_THEMES.find((t) => t.id === theme)?.premium) setTheme("obsidian");
  }, [usage.premium, theme]);

  const data = {
    coin,
    ticker,
    entry,
    current,
    gain: gainOverride || autoGain || "",
    message,
    theme,
    watermark: !usage.premium,
    logo: syndicate ? logo : null,
    brandMark,
  };

  useEffect(() => {
    if (previewRef.current) drawCard(previewRef.current, data, fonts);
  }, [coin, ticker, entry, current, gainOverride, message, theme, logo, fonts, usage.premium, syndicate, brandMark]);

  const onLogo = (file?: File) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => setLogo(img);
    img.src = url;
  };

  const exportPng = async () => {
    if (!usage.consume()) {
      setBlocked(true);
      return;
    }
    setBlocked(false);
    setExporting(true);
    const [w, h] = usage.premium ? [3840, 2160] : [1920, 1080];
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    drawCard(c, data, fonts);
    c.toBlob((blob) => {
      if (blob) {
        const slug = (ticker || "pulse").replace(/[^a-z0-9]/gi, "").toLowerCase();
        downloadBlob(blob, `pulsecast-${slug}-${usage.premium ? "4k" : "hd"}.png`);
      }
      setExporting(false);
    }, "image/png");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <span ref={monoRef} className="pointer-events-none absolute font-mono opacity-0" aria-hidden>
        0
      </span>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Coin name</Label>
            <input className="field" value={coin} onChange={(e) => setCoin(e.target.value)} maxLength={32} />
          </div>
          <div>
            <Label>Ticker</Label>
            <input
              className="field font-mono uppercase"
              value={ticker}
              onChange={(e) => setTicker(e.target.value.replace(/[^a-z0-9$]/gi, ""))}
              maxLength={12}
            />
          </div>
          <div>
            <Label>Entry MC</Label>
            <input className="field font-mono" value={entry} onChange={(e) => setEntry(e.target.value)} placeholder="$42K" />
          </div>
          <div>
            <Label>Current MC</Label>
            <input className="field font-mono" value={current} onChange={(e) => setCurrent(e.target.value)} placeholder="$1.2M" />
          </div>
        </div>
        <div>
          <Label hint={autoGain ? `auto: ${autoGain}` : undefined}>% gain (optional override)</Label>
          <input
            className="field font-mono"
            value={gainOverride}
            onChange={(e) => setGainOverride(e.target.value.slice(0, 12))}
            placeholder={autoGain ?? "+250%"}
          />
        </div>
        <div>
          <Label hint={`${message.length}/120`}>Custom message</Label>
          <input className="field" value={message} onChange={(e) => setMessage(e.target.value.slice(0, 120))} />
        </div>
        <div>
          <Label>Theme</Label>
          <div className="grid grid-cols-2 gap-2">
            {CARD_THEMES.map((t) => {
              const locked = t.premium && !usage.premium;
              return (
                <button
                  key={t.id}
                  disabled={locked}
                  onClick={() => setTheme(t.id)}
                  title={locked ? `Hold ${siteConfig.gates.pro.toLocaleString("en-US")}+ ${siteConfig.ticker} to unlock` : undefined}
                  className={`flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-55 ${
                    theme === t.id ? "chip-active" : "border-white/[0.06] bg-ink/40 hover:border-white/20"
                  }`}
                >
                  <span
                    className="h-5 w-5 shrink-0 rounded-full ring-1 ring-white/20"
                    style={{ background: `linear-gradient(135deg, ${t.swatch[0]}, ${t.swatch[1]})` }}
                  />
                  <span className="truncate">{t.label}</span>
                  {locked && (
                    <>
                      <Lock className="ml-auto h-3.5 w-3.5 shrink-0 text-amber-200/80 sm:hidden" aria-label="Pro" />
                      <span className="ml-auto hidden sm:inline-flex"><ProBadge /></span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <Label>
            <span className="flex items-center gap-1.5">
              Brand logo <Crown className="h-3.5 w-3.5 text-amber-300" />
            </span>
          </Label>
          {syndicate ? (
            <div className="flex items-center gap-2">
              <label className="field flex cursor-pointer items-center gap-2 text-white/60 hover:text-white">
                <ImagePlus className="h-4 w-4" />
                {logo ? "Replace logo" : "Upload PNG / JPG / SVG"}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => onLogo(e.target.files?.[0])} />
              </label>
              {logo && (
                <button onClick={() => setLogo(null)} className="rounded-lg p-2 text-white/50 hover:text-white" aria-label="Remove logo">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-white/10 px-3 py-2.5 text-xs text-white/40">
              Alpha Syndicate perk — hold {siteConfig.gates.syndicate.toLocaleString("en-US")}+ {siteConfig.ticker}
            </div>
          )}
        </div>
      </div>

      <div className="min-w-0 space-y-4">
        <div className="text-xs font-semibold uppercase tracking-widest text-white/40">
          Live canvas preview · {usage.premium ? "3840×2160 export, no watermark" : "1920×1080 export, watermarked"}
        </div>
        <div className="glass overflow-hidden rounded-[28px] p-1.5 shadow-[0_30px_80px_-20px_rgba(0,242,254,0.25),0_30px_80px_-30px_rgba(124,58,237,0.5)]">
          <canvas ref={previewRef} width={1600} height={900} className="block aspect-video h-auto w-full rounded-[22px]" />
        </div>
        {blocked && <LimitNotice />}
        <button onClick={exportPng} disabled={exporting} className={`${primaryBtn} w-full py-3.5`}>
          {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          Download PNG {usage.premium ? "(4K)" : "(HD)"}
        </button>
      </div>
    </div>
  );
}
