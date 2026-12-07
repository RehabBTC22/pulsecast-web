"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, Check, Copy, Heart, Loader2, MessageCircle, Repeat2, Sparkles, BarChart2 } from "lucide-react";
import { copyText } from "@/lib/clipboard";
import { composeThread, TONES, type Tone } from "@/lib/thread-engine";
import { useUsage } from "@/lib/usage";
import { LogoMark } from "../Logo";
import { Label, LimitNotice, ghostBtn, primaryBtn } from "./shared";

const SAMPLE_NOTES =
  "AI media studio for crypto traders live on day one. Hold to unlock unlimited 4K exports. 0% team allocation, pure Pump.fun fair launch. Creator fees fund AI infra plus public buyback and burn.";

export function ThreadTab() {
  const usage = useUsage();
  const [name, setName] = useState("Pulsecast AI");
  const [ticker, setTicker] = useState("PULSE");
  const [notes, setNotes] = useState(SAMPLE_NOTES);
  const [tone, setTone] = useState<Tone>("degen");
  const [posts, setPosts] = useState<string[]>([]);
  const [source, setSource] = useState<"local" | "openai">("local");
  const [loading, setLoading] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [copied, setCopied] = useState<number | "all" | null>(null);

  const generate = async () => {
    if (!usage.consume()) {
      setBlocked(true);
      return;
    }
    setBlocked(false);
    setLoading(true);
    const input = { name, ticker, notes, tone };
    try {
      const r = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (r.ok) {
        const data = (await r.json()) as { posts: string[] | null };
        if (Array.isArray(data.posts) && data.posts.length) {
          setPosts(data.posts);
          setSource("openai");
          setLoading(false);
          return;
        }
      }
    } catch {
      /* fall through to local engine */
    }
    await new Promise((res) => setTimeout(res, 450)); // feel of composing
    setPosts(composeThread(input));
    setSource("local");
    setLoading(false);
  };

  const doCopy = async (text: string, key: number | "all") => {
    if (await copyText(text)) {
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    }
  };

  const handle = `@${(ticker || "pulse").replace(/^\$/, "").toLowerCase()}`;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* Inputs */}
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Token name</Label>
            <input className="field" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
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
        </div>
        <div>
          <Label hint={`${notes.length}/1000`}>Narrative / raw notes</Label>
          <textarea
            className="field min-h-[140px] resize-y leading-relaxed"
            value={notes}
            onChange={(e) => setNotes(e.target.value.slice(0, 1000))}
            placeholder="Paste alpha, catalysts, bullet points…"
          />
        </div>
        <div>
          <Label>Tone</Label>
          <div className="grid gap-2 sm:grid-cols-3">
            {TONES.map((t) => (
              <button
                key={t.id}
                onClick={() => setTone(t.id)}
                className={`rounded-2xl border px-3 py-2.5 text-left transition ${
                  tone === t.id
                    ? "chip-active"
                    : "border-white/[0.06] bg-ink/40 hover:border-white/20"
                }`}
              >
                <div className="text-sm font-bold text-white">{t.label}</div>
                <div className="text-[11px] leading-snug text-white/45">{t.hint}</div>
              </button>
            ))}
          </div>
        </div>
        {blocked && <LimitNotice />}
        <button onClick={generate} disabled={loading} className={`${primaryBtn} w-full py-3.5`}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          Generate thread
        </button>
      </div>

      {/* Output */}
      <div className="min-w-0 space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold uppercase tracking-widest text-white/40">
            X preview {posts.length > 0 && <span className="ml-1 text-cyan">· {source === "openai" ? "OpenAI" : "Pulse engine"}</span>}
          </div>
          {posts.length > 0 && (
            <button onClick={() => doCopy(posts.join("\n\n"), "all")} className={`${ghostBtn} px-3 py-1.5 text-xs`}>
              {copied === "all" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied === "all" ? "Copied!" : "Copy full thread"}
            </button>
          )}
        </div>

        {posts.length === 0 ? (
          <div className="glass grid min-h-[340px] place-items-center rounded-[28px] border-dashed p-8 text-center text-sm text-white/40">
            <div>
              <div className="mb-4 flex justify-center">
                <LogoMark className="h-14 w-14 animate-orb" rounded="rounded-full" />
              </div>
              Hit <b className="text-white/70">Generate thread</b> — the sample notes are pre-filled.
            </div>
          </div>
        ) : (
          <div className="glass max-h-[560px] space-y-0 overflow-y-auto rounded-[28px] pr-1">
            <AnimatePresence initial={false}>
              {posts.map((p, i) => (
                <motion.article
                  key={`${i}-${p.slice(0, 12)}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  className="relative flex gap-3 border-b border-white/[0.06] p-4 last:border-b-0"
                >
                  <div className="flex flex-col items-center">
                    <LogoMark className="h-10 w-10" rounded="rounded-full" glow={false} />
                    {i < posts.length - 1 && (
                      <div className="mt-1 w-0.5 flex-1 rounded-full bg-gradient-to-b from-cyan/40 via-indigo/30 to-violet/20" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 text-sm">
                      <span className="font-bold text-white">{name || "Pulsecast AI"}</span>
                      <BadgeCheck className="h-4 w-4 text-cyan" />
                      <span className="truncate text-white/40">
                        {handle} · now
                      </span>
                      <button
                        onClick={() => doCopy(p, i)}
                        className="ml-auto rounded-lg p-1.5 text-white/40 transition hover:bg-white/10 hover:text-white"
                        aria-label="Copy post"
                      >
                        {copied === i ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                      </button>
                    </div>
                    <p className="mt-1 whitespace-pre-line text-[15px] leading-relaxed text-white/90">{p}</p>
                    {i === 0 && (
                      <div className="relative mt-3 isolate overflow-hidden rounded-[22px] border border-white/[0.07] border-t-white/[0.14] bg-ink/60 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                        <div aria-hidden className="absolute -right-10 -top-14 -z-10 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(0,242,254,0.35),transparent_65%)] blur-xl" />
                        <div aria-hidden className="absolute -bottom-16 left-6 -z-10 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.4),transparent_65%)] blur-xl" />
                        <div className="flex items-center justify-between">
                          <span className="rounded-full border border-cyan/30 bg-cyan/10 px-2.5 py-0.5 font-mono text-xs font-bold text-cyan">
                            ${(ticker || "PULSE").replace(/^\$/, "").toUpperCase()}
                          </span>
                          <span className="font-mono text-[10px] font-bold tracking-widest text-white/50">THREAD • 1/{posts.length}</span>
                        </div>
                        <div className="mt-5 flex items-end justify-between gap-4">
                          <div className="min-w-0">
                            <div className="truncate text-2xl font-extrabold leading-tight text-white sm:text-3xl">{name}</div>
                            <div className="mt-1 text-sm text-white/60">
                              {TONES.find((t) => t.id === tone)?.label} · Solana
                            </div>
                          </div>
                          <LogoMark className="h-16 w-16 animate-orb sm:h-20 sm:w-20" rounded="rounded-full" sizes="80px" />
                        </div>
                      </div>
                    )}
                    <div className="mt-3 flex max-w-sm justify-between text-xs text-white/35">
                      <MessageCircle className="h-3.5 w-3.5" />
                      <Repeat2 className="h-3.5 w-3.5" />
                      <Heart className="h-3.5 w-3.5" />
                      <BarChart2 className="h-3.5 w-3.5" />
                    </div>
                    <div className="mt-2 text-right font-mono text-[10px] text-white/30">{p.length}/280</div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
