"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Mic2, Pause, Play, Square, Volume2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import { downloadBlob } from "@/lib/clipboard";
import { useUsage } from "@/lib/usage";
import { Label, LimitNotice, ProBadge, ghostBtn, primaryBtn } from "./shared";

type ProfileId = "anchor" | "cyber" | "calm";

const PROFILES: {
  id: ProfileId;
  label: string;
  desc: string;
  rate: number;
  pitch: number;
  pro: boolean;
  prefer: RegExp;
  color: [string, string];
}[] = [
  {
    id: "anchor",
    label: "Alpha Anchor",
    desc: "Confident newsroom delivery",
    rate: 1.05,
    pitch: 0.9,
    pro: false,
    prefer: /(guy|david|daniel|uk english male|alex|george|ryan|male)/i,
    color: ["#00F2FE", "#7C3AED"],
  },
  {
    id: "calm",
    label: "Calm Analyst",
    desc: "Measured, research-desk tone",
    rate: 0.92,
    pitch: 1.05,
    pro: false,
    prefer: /(aria|samantha|zira|jenny|google us english|female|karen|moira)/i,
    color: ["#22D3EE", "#4F46E5"],
  },
  {
    id: "cyber",
    label: "Cyber Narrator",
    desc: "Low, synthetic, cinematic",
    rate: 0.88,
    pitch: 0.55,
    pro: true,
    prefer: /(fred|ralph|zarvox|google uk english male|microsoft mark|christopher|eric)/i,
    color: ["#E879F9", "#22D3EE"],
  },
];

const SAMPLE = `GM degens and builders. This is your Pulsecast market brief. Solana volume is heating up, fresh narratives are rotating fast, and the AI meta is back on the timeline. Today we're watching ${siteConfig.ticker} — a fair-launched media studio where holders unlock studio-grade tools. As always: not financial advice. Stay sharp, stay early.`;

function chunk(text: string) {
  // Short chunks avoid Chrome's ~15s utterance cutoff.
  const parts = text.replace(/\s+/g, " ").match(/[^.!?]+[.!?]*/g) ?? [text];
  return parts.map((p) => p.trim()).filter(Boolean);
}

export function VoiceTab() {
  const usage = useUsage();
  const [text, setText] = useState(SAMPLE);
  const [profile, setProfile] = useState<ProfileId>("anchor");
  const [rate, setRate] = useState(1.05);
  const [pitch, setPitch] = useState(0.9);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [status, setStatus] = useState<"idle" | "playing" | "paused">("idle");
  const [supported, setSupported] = useState(true);
  const [blocked, setBlocked] = useState(false);
  const [progress, setProgress] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const energy = useRef(0);
  const statusRef = useRef(status);
  statusRef.current = status;

  const current = PROFILES.find((p) => p.id === profile)!;

  // Load voices (async in most browsers).
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
      return;
    }
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, []);

  const pickVoice = useCallback(() => {
    const en = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
    const pool = en.length ? en : voices;
    return pool.find((v) => current.prefer.test(v.name)) ?? pool[0] ?? null;
  }, [voices, current]);

  const selectProfile = (id: ProfileId) => {
    const p = PROFILES.find((x) => x.id === id)!;
    if (p.pro && !usage.premium) return;
    setProfile(id);
    setRate(p.rate);
    setPitch(p.pitch);
  };

  // Waveform animation loop.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let t = 0;
    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const playing = statusRef.current === "playing";
      const target = playing ? 0.35 + energy.current : 0.04;
      energy.current *= 0.9;
      t += playing ? 0.09 : 0.02;

      const bars = Math.max(28, Math.floor(w / 9));
      const bw = w / bars;
      const mid = h / 2;
      const amps: number[] = [];
      for (let i = 0; i < bars; i++) {
        const x = i / (bars - 1);
        const env = Math.sin(Math.PI * x) ** 0.6;
        const n =
          Math.abs(Math.sin(i * 0.45 + t * 2.1) * 0.55 + Math.sin(i * 0.13 - t * 1.3) * 0.35 + Math.sin(i * 1.7 + t * 3.7) * 0.2);
        amps.push(Math.max(0.03, Math.min(1, target * env * (0.4 + n))));
      }

      // 1) Liquid-glass envelope: smooth mirrored fluid shape behind the bars.
      const fill = ctx.createLinearGradient(0, 0, w, 0);
      fill.addColorStop(0, current.color[0]);
      fill.addColorStop(0.5, "#4F46E5");
      fill.addColorStop(1, current.color[1]);
      // Smooth curve through bar tops (quadratic through midpoints), mirrored.
      const pts = (sign: 1 | -1) => amps.map((a, i) => [(i + 0.5) * bw, mid - sign * a * h * 0.46] as const);
      const curve = (sign: 1 | -1) => {
        const p = pts(sign);
        ctx.moveTo(0, mid);
        for (let i = 0; i < p.length - 1; i++) {
          ctx.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
        }
        ctx.lineTo(w, mid);
      };
      ctx.save();
      ctx.beginPath();
      curve(1);
      ctx.closePath();
      curve(-1);
      ctx.closePath();
      ctx.globalAlpha = playing ? 0.22 : 0.1;
      ctx.fillStyle = fill;
      ctx.shadowColor = current.color[0];
      ctx.shadowBlur = 30;
      ctx.fill();
      ctx.restore();

      // 2) Rounded glass capsules with neon glow.
      const barG = ctx.createLinearGradient(0, mid - h / 2, 0, mid + h / 2);
      barG.addColorStop(0, "#E0FDFF");
      barG.addColorStop(0.3, current.color[0]);
      barG.addColorStop(0.7, "#4F46E5");
      barG.addColorStop(1, current.color[1]);
      ctx.save();
      ctx.shadowColor = current.color[0];
      ctx.shadowBlur = playing ? 14 : 4;
      ctx.globalAlpha = playing ? 0.95 : 0.4;
      ctx.fillStyle = barG;
      for (let i = 0; i < bars; i++) {
        const bh = Math.max(bw * 0.5, amps[i] * h * 0.86);
        ctx.beginPath();
        ctx.roundRect(i * bw + bw * 0.27, mid - bh / 2, bw * 0.46, bh, bw * 0.23);
        ctx.fill();
      }
      ctx.restore();

      // 3) Specular highlight line across the "glass".
      const spec = ctx.createLinearGradient(0, 0, w, 0);
      spec.addColorStop(0, "rgba(255,255,255,0)");
      spec.addColorStop(0.5, "rgba(255,255,255,0.18)");
      spec.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = spec;
      ctx.fillRect(0, mid - 0.5, w, 1);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [current]);

  const stop = () => {
    window.speechSynthesis.cancel();
    setStatus("idle");
    setProgress(0);
  };

  const play = () => {
    const synth = window.speechSynthesis;
    if (status === "playing") {
      synth.pause();
      setStatus("paused");
      return;
    }
    if (status === "paused") {
      synth.resume();
      setStatus("playing");
      return;
    }
    if (!text.trim()) return;
    if (!usage.consume()) {
      setBlocked(true);
      return;
    }
    setBlocked(false);
    synth.cancel();

    const parts = chunk(text);
    const total = text.length;
    const voice = pickVoice();
    let offset = 0;
    parts.forEach((part, idx) => {
      const u = new SpeechSynthesisUtterance(part);
      if (voice) u.voice = voice;
      u.lang = voice?.lang ?? "en-US";
      u.rate = rate;
      u.pitch = pitch;
      const base = offset;
      offset += part.length + 1;
      u.onstart = () => {
        energy.current = 0.6;
        setProgress(base / total);
      };
      u.onboundary = (e) => {
        energy.current = 0.45 + Math.random() * 0.4;
        setProgress(Math.min(1, (base + e.charIndex) / total));
      };
      if (idx === parts.length - 1) {
        u.onend = () => {
          setStatus("idle");
          setProgress(1);
        };
      }
      u.onerror = (e) => {
        if (e.error !== "interrupted" && e.error !== "canceled") setStatus("idle");
      };
      synth.speak(u);
    });
    setStatus("playing");
  };

  const downloadPack = () => {
    const voice = pickVoice();
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const seconds = Math.round((words / (150 * rate)) * 60);
    const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const ssml = `<speak>\n  <prosody rate="${Math.round(rate * 100)}%" pitch="${pitch >= 1 ? "+" : ""}${Math.round((pitch - 1) * 50)}%">\n${chunk(text)
      .map((s) => `    <s>${esc(s)}</s>`)
      .join('\n    <break time="250ms"/>\n')}\n  </prosody>\n</speak>`;
    const md = `# PULSECAST AI — Audio Script Pack

Generated: ${new Date().toISOString()}

| Setting | Value |
|---|---|
| Voice profile | ${current.label} |
| Engine voice | ${voice?.name ?? "browser default"} |
| Speed | ${rate.toFixed(2)}x |
| Pitch | ${pitch.toFixed(2)} |
| Words | ${words} |
| Est. duration | ~${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")} |

## Script

${text.trim()}

## Teleprompter (one line per beat)

${chunk(text)
  .map((s, i) => `${String(i + 1).padStart(2, "0")}. ${s}`)
  .join("\n")}

## SSML (paste into any TTS provider)

\`\`\`xml
${ssml}
\`\`\`
`;
    downloadBlob(new Blob([md], { type: "text/markdown;charset=utf-8" }), `pulsecast-voice-${current.id}-${Date.now()}.md`);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="space-y-4">
        <div>
          <Label hint={`${text.length}/1500`}>Script</Label>
          <textarea
            className="field min-h-[170px] resize-y leading-relaxed"
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 1500))}
          />
        </div>
        <div>
          <Label>Voice profile</Label>
          <div className="grid gap-2 sm:grid-cols-3">
            {PROFILES.map((p) => {
              const locked = p.pro && !usage.premium;
              return (
                <button
                  key={p.id}
                  onClick={() => selectProfile(p.id)}
                  disabled={locked}
                  title={locked ? `Hold ${siteConfig.gates.pro.toLocaleString("en-US")}+ ${siteConfig.ticker} to unlock` : undefined}
                  className={`rounded-2xl border px-3 py-2.5 text-left transition disabled:cursor-not-allowed ${
                    profile === p.id
                      ? "chip-active"
                      : "border-white/[0.06] bg-ink/40 hover:border-white/20"
                  } ${locked ? "opacity-60" : ""}`}
                >
                  <div className="flex items-center gap-1.5 text-sm font-bold text-white">
                    {p.label} {locked && <ProBadge />}
                  </div>
                  <div className="text-[11px] leading-snug text-white/45">{p.desc}</div>
                </button>
              );
            })}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label hint={`${rate.toFixed(2)}x`}>Speed</Label>
            <input type="range" min={0.5} max={1.8} step={0.05} value={rate} onChange={(e) => setRate(+e.target.value)} className="w-full" disabled={status !== "idle"} />
          </div>
          <div>
            <Label hint={pitch.toFixed(2)}>Pitch</Label>
            <input type="range" min={0.1} max={2} step={0.05} value={pitch} onChange={(e) => setPitch(+e.target.value)} className="w-full" disabled={status !== "idle"} />
          </div>
        </div>
        {blocked && <LimitNotice />}
      </div>

      <div className="min-w-0 space-y-4">
        <div className="glass relative overflow-hidden rounded-[28px] p-5 sm:p-6">
          <div aria-hidden className="pointer-events-none absolute -z-10 -right-16 -top-16 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(0,242,254,0.18),transparent_70%)] blur-2xl" />
          <div aria-hidden className="pointer-events-none absolute -z-10 -bottom-20 -left-10 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.2),transparent_70%)] blur-2xl" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-cyan via-indigo to-violet shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_0_20px_-4px_rgba(0,242,254,0.6)]">
                <Mic2 className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">{current.label}</div>
                <div className="max-w-[200px] truncate font-mono text-[11px] text-white/40 sm:max-w-xs">
                  {pickVoice()?.name ?? (supported ? "loading voices…" : "not supported")}
                </div>
              </div>
            </div>
            <span
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-widest ${
                status === "playing" ? "bg-emerald-400/15 text-emerald-300" : "bg-white/5 text-white/40"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${status === "playing" ? "animate-pulse bg-emerald-400" : "bg-white/30"}`} />
              {status === "playing" ? "ON AIR" : status === "paused" ? "PAUSED" : "STANDBY"}
            </span>
          </div>

          <div className="relative mt-6 overflow-hidden rounded-[22px] border border-white/[0.05] border-t-white/[0.1] bg-ink/50 px-2 shadow-[inset_0_2px_14px_rgba(0,0,0,0.45)]">
            <canvas ref={canvasRef} className="block h-36 w-full sm:h-44" />
          </div>

          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.06] shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan via-indigo to-violet transition-[width] duration-300"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button onClick={play} disabled={!supported} className={`${primaryBtn} min-w-[140px]`}>
              {status === "playing" ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {status === "playing" ? "Pause" : status === "paused" ? "Resume" : "Play voiceover"}
            </button>
            <button onClick={stop} disabled={status === "idle"} className={ghostBtn} aria-label="Stop">
              <Square className="h-4 w-4" />
            </button>
            <button onClick={downloadPack} className={`${ghostBtn} ml-auto`}>
              <Download className="h-4 w-4" /> Script pack
            </button>
          </div>
        </div>
        <p className="flex items-start gap-2 text-xs leading-relaxed text-white/40">
          <Volume2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Speech is synthesized locally by your browser&apos;s Web Speech engine — voices vary by OS and browser. The
          script pack includes the script, a teleprompter cut and SSML for any external TTS provider.
          {!supported && " Your browser does not support speech synthesis."}
        </p>
      </div>
    </div>
  );
}
