/** HTML5 Canvas renderer for glassmorphic launch / PnL cards. */

export type CardTheme = "obsidian" | "aurora" | "gold" | "neon";

export const CARD_THEMES: { id: CardTheme; label: string; premium: boolean; swatch: string[] }[] = [
  { id: "obsidian", label: "Obsidian Violet", premium: false, swatch: ["#7C3AED", "#4F46E5"] },
  { id: "aurora", label: "Cyan Aurora", premium: false, swatch: ["#00F2FE", "#4F46E5"] },
  { id: "gold", label: "Syndicate Gold", premium: true, swatch: ["#F5C451", "#B45309"] },
  { id: "neon", label: "Neon Pulse", premium: true, swatch: ["#22D3EE", "#E879F9"] },
];

export type CardData = {
  coin: string;
  ticker: string;
  entry: string;
  current: string;
  gain: string;
  message: string;
  theme: CardTheme;
  watermark: boolean;
  logo?: HTMLImageElement | null;
  /** Brand orb drawn next to the footer credit. */
  brandMark?: HTMLImageElement | null;
};

const PALETTE: Record<CardTheme, { a: string; b: string; c: string; accent: string; text: string }> = {
  obsidian: { a: "#7C3AED", b: "#4F46E5", c: "#00F2FE", accent: "#A78BFA", text: "#F5F3FF" },
  aurora: { a: "#00F2FE", b: "#4F46E5", c: "#7C3AED", accent: "#67E8F9", text: "#ECFEFF" },
  gold: { a: "#F5C451", b: "#B45309", c: "#7C3AED", accent: "#FCD34D", text: "#FFFBEB" },
  neon: { a: "#E879F9", b: "#22D3EE", c: "#7C3AED", accent: "#22D3EE", text: "#FDF4FF" },
};

/** Parse "$12.4K", "1.2m", "250000" → number. */
export function parseCap(v: string): number | null {
  const m = v.replace(/[$,\s]/g, "").match(/^(\d*\.?\d+)([kmb])?$/i);
  if (!m) return null;
  const mult = { k: 1e3, m: 1e6, b: 1e9 }[(m[2] ?? "").toLowerCase() as "k" | "m" | "b"] ?? 1;
  return Number(m[1]) * mult;
}

export function formatCap(n: number) {
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

export function computeGain(entry: string, current: string): string | null {
  const e = parseCap(entry);
  const c = parseCap(current);
  if (!e || !c) return null;
  const pct = ((c - e) / e) * 100;
  return `${pct >= 0 ? "+" : ""}${pct.toFixed(pct > 999 ? 0 : 1)}%`;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function blob(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, hexA(color, alpha));
  g.addColorStop(1, hexA(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function hexA(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxW: number, size: number, weight: number, family: string) {
  let s = size;
  do {
    ctx.font = `${weight} ${s}px ${family}`;
    if (ctx.measureText(text).width <= maxW) break;
    s -= 2;
  } while (s > 10);
  return s;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
      if (lines.length === maxLines) break;
    } else line = test;
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length === maxLines && words.join(" ") !== lines.join(" ")) {
    lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "") + "…";
  }
  return lines;
}

/** Draw a 16:9 card into a canvas of any size (scale-independent). */
export function drawCard(canvas: HTMLCanvasElement, d: CardData, fonts: { sans: string; mono: string }) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const u = W / 1600; // design unit
  const p = PALETTE[d.theme];
  const sans = fonts.sans;
  const mono = fonts.mono;

  // Background
  ctx.fillStyle = "#030307";
  ctx.fillRect(0, 0, W, H);
  blob(ctx, W * 0.12, H * 0.1, 760 * u, p.a, 0.55);
  blob(ctx, W * 0.92, H * 0.95, 820 * u, p.b, 0.55);
  blob(ctx, W * 0.75, H * 0.05, 520 * u, p.c, 0.35);

  // Grid
  ctx.strokeStyle = "rgba(255,255,255,0.035)";
  ctx.lineWidth = 1 * u;
  for (let x = 0; x < W; x += 64 * u) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y < H; y += 64 * u) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Glass panel
  const px = 80 * u, py = 80 * u, pw = W - 160 * u, ph = H - 160 * u, pr = 48 * u;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 60 * u;
  ctx.shadowOffsetY = 24 * u;
  roundRect(ctx, px, py, pw, ph, pr);
  ctx.fillStyle = "rgba(255,255,255,0.055)";
  ctx.fill();
  ctx.restore();

  const sheen = ctx.createLinearGradient(px, py, px + pw, py + ph);
  sheen.addColorStop(0, "rgba(255,255,255,0.10)");
  sheen.addColorStop(0.4, "rgba(255,255,255,0.02)");
  sheen.addColorStop(1, "rgba(255,255,255,0.05)");
  roundRect(ctx, px, py, pw, ph, pr);
  ctx.fillStyle = sheen;
  ctx.fill();

  const border = ctx.createLinearGradient(px, py, px + pw, py + ph);
  border.addColorStop(0, hexA(p.accent, 0.75));
  border.addColorStop(0.5, "rgba(255,255,255,0.12)");
  border.addColorStop(1, hexA(p.b, 0.6));
  ctx.lineWidth = 2 * u;
  ctx.strokeStyle = border;
  roundRect(ctx, px, py, pw, ph, pr);
  ctx.stroke();

  // inner top highlight
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 1.5 * u;
  ctx.beginPath();
  ctx.moveTo(px + pr, py + 1.5 * u);
  ctx.lineTo(px + pw - pr, py + 1.5 * u);
  ctx.stroke();

  const L = px + 72 * u;
  const R = px + pw - 72 * u;

  // Header row: logo / ticker pill
  let headX = L;
  if (d.logo) {
    const s = 72 * u;
    ctx.save();
    roundRect(ctx, L, py + 64 * u, s, s, 18 * u);
    ctx.clip();
    ctx.drawImage(d.logo, L, py + 64 * u, s, s);
    ctx.restore();
    headX += s + 24 * u;
  }
  const ticker = `$${(d.ticker || "PULSE").replace(/^\$/, "").toUpperCase()}`;
  ctx.font = `700 ${34 * u}px ${mono}`;
  const tw = ctx.measureText(ticker).width + 48 * u;
  roundRect(ctx, headX, py + 74 * u, tw, 54 * u, 27 * u);
  ctx.fillStyle = hexA(p.accent, 0.16);
  ctx.fill();
  ctx.strokeStyle = hexA(p.accent, 0.55);
  ctx.lineWidth = 1.5 * u;
  ctx.stroke();
  ctx.fillStyle = p.accent;
  ctx.textBaseline = "middle";
  ctx.fillText(ticker, headX + 24 * u, py + 101 * u);

  ctx.font = `600 ${26 * u}px ${sans}`;
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.textAlign = "right";
  ctx.fillText("SOLANA · LAUNCH CARD", R, py + 101 * u);
  ctx.textAlign = "left";

  // Coin name
  ctx.textBaseline = "alphabetic";
  const coin = d.coin || "Pulsecast AI";
  const cs = fitText(ctx, coin, pw * 0.58, 92 * u, 800, sans);
  ctx.fillStyle = p.text;
  ctx.font = `800 ${cs}px ${sans}`;
  ctx.fillText(coin, L, py + 250 * u);

  // Big gain number
  const gain = d.gain || computeGain(d.entry, d.current) || "+0%";
  const positive = !gain.trim().startsWith("-");
  const gs = fitText(ctx, gain, pw * 0.6, 210 * u, 800, mono);
  const gg = ctx.createLinearGradient(L, 0, L + pw * 0.6, 0);
  gg.addColorStop(0, positive ? "#34D399" : "#F87171");
  gg.addColorStop(1, positive ? p.accent : "#FB7185");
  ctx.save();
  ctx.shadowColor = hexA(positive ? "#34D399" : "#F87171", 0.45);
  ctx.shadowBlur = 50 * u;
  ctx.fillStyle = gg;
  ctx.font = `800 ${gs}px ${mono}`;
  ctx.fillText(gain, L - 6 * u, py + 470 * u);
  ctx.restore();

  // Message
  ctx.font = `500 ${32 * u}px ${sans}`;
  ctx.fillStyle = "rgba(255,255,255,0.78)";
  wrap(ctx, d.message || "Studio-grade alpha, minted in seconds.", pw * 0.56, 2).forEach((line, i) =>
    ctx.fillText(line, L, py + 560 * u + i * 44 * u),
  );

  // Stat boxes (right column)
  const boxW = 380 * u, boxH = 150 * u, bx = R - boxW;
  const stats = [
    { k: "ENTRY MC", v: d.entry ? formatOrRaw(d.entry) : "—" },
    { k: "CURRENT MC", v: d.current ? formatOrRaw(d.current) : "—" },
  ];
  stats.forEach((s, i) => {
    const by = py + 190 * u + i * (boxH + 28 * u);
    roundRect(ctx, bx, by, boxW, boxH, 28 * u);
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1.5 * u;
    ctx.stroke();
    ctx.font = `600 ${22 * u}px ${sans}`;
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.fillText(s.k, bx + 32 * u, by + 50 * u);
    ctx.font = `700 ${52 * u}px ${mono}`;
    ctx.fillStyle = p.text;
    ctx.fillText(s.v, bx + 32 * u, by + 116 * u);
  });

  // Sparkline
  const sx = bx, sy = py + 560 * u, sw = boxW, sh = 90 * u;
  const pts = 28;
  ctx.beginPath();
  for (let i = 0; i < pts; i++) {
    const t = i / (pts - 1);
    const trend = positive ? 1 - t : t;
    const noise = Math.sin(i * 1.7 + coin.length) * 0.12 + Math.cos(i * 0.9) * 0.08;
    const y = sy + sh * Math.min(1, Math.max(0, trend * 0.85 + noise + 0.05));
    if (i === 0) ctx.moveTo(sx + t * sw, y);
    else ctx.lineTo(sx + t * sw, y);
  }
  ctx.strokeStyle = positive ? "#34D399" : "#F87171";
  ctx.lineWidth = 4 * u;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Footer
  ctx.font = `600 ${24 * u}px ${mono}`;
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.fillText(new Date().toISOString().slice(0, 10), L, py + ph - 56 * u);
  ctx.textAlign = "right";
  ctx.fillText("Generated with PULSECAST AI", R, py + ph - 56 * u);
  if (d.brandMark) {
    const credit = ctx.measureText("Generated with PULSECAST AI").width;
    const s = 44 * u;
    const cx = R - credit - 18 * u - s / 2;
    const cy = py + ph - 56 * u - 8 * u;
    ctx.save();
    ctx.shadowColor = "rgba(0,242,254,0.6)";
    ctx.shadowBlur = 18 * u;
    ctx.beginPath();
    ctx.arc(cx, cy, s / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = "#030307";
    ctx.fill();
    ctx.clip();
    ctx.drawImage(d.brandMark, cx - s / 2, cy - s / 2, s, s);
    ctx.restore();
  }
  ctx.textAlign = "left";

  // Watermark (free tier)
  if (d.watermark) {
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-0.22);
    ctx.font = `800 ${120 * u}px ${sans}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fillText("PULSECAST.AI", 0, 0);
    ctx.restore();
    ctx.font = `700 ${22 * u}px ${mono}`;
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.textAlign = "right";
    ctx.fillText("PULSECAST.AI · FREE", W - 36 * u, H - 30 * u);
    ctx.textAlign = "left";
  }
}

function formatOrRaw(v: string) {
  const n = parseCap(v);
  return n ? formatCap(n) : v;
}
