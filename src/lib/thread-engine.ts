/**
 * In-browser "AI" thread composer. Deterministic templates + keyword extraction
 * so it works instantly with no API key. If OPENAI_API_KEY is configured, the
 * /api/generate route is tried first and this is the fallback.
 */

export type Tone = "degen" | "institutional" | "breaking";

export type ThreadInput = {
  name: string;
  ticker: string;
  notes: string;
  tone: Tone;
};

export const TONES: { id: Tone; label: string; hint: string }[] = [
  { id: "degen", label: "Degen Hype", hint: "High-energy, meme-native, CT-ready" },
  { id: "institutional", label: "Institutional Research", hint: "Measured, data-led, thesis-first" },
  { id: "breaking", label: "Breaking Alpha", hint: "Urgent, news-wire, signal over noise" },
];

const STOP = new Set(
  "the a an and or but of to in on for with is are was were be been it this that these those at by from as we our you your they their i my me just very really so not no yes will can could should would has have had do does did into about over under than then also more most some any all its it's".split(
    " ",
  ),
);

function sentences(notes: string) {
  return notes
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+|\n|;|•|- /)
    .map((s) => s.trim().replace(/^[-–•*]\s*/, ""))
    .filter((s) => s.length > 3);
}

function keywords(notes: string, max = 4) {
  const freq = new Map<string, number>();
  for (const w of notes.toLowerCase().match(/[a-z0-9$][a-z0-9$-]{2,}/g) ?? []) {
    if (STOP.has(w)) continue;
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, max)
    .map(([w]) => w);
}

const pick = <T,>(arr: T[], seed: number) => arr[Math.abs(seed) % arr.length];

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

function clip(s: string, max = 270) {
  return s.length <= max ? s : s.slice(0, max - 1).trimEnd() + "…";
}

export function composeThread(input: ThreadInput, seed = Date.now()): string[] {
  const name = input.name.trim() || "Pulsecast";
  const raw = input.ticker.trim().replace(/^\$/, "").toUpperCase() || "PULSE";
  const t = `$${raw}`;
  const facts = sentences(input.notes);
  const kw = keywords(input.notes);
  const tags = kw.slice(0, 2).map((k) => `#${k.replace(/[^a-z0-9]/gi, "")}`);
  const f = (i: number, fb: string) => cap(facts[i] ?? fb);

  if (input.tone === "degen") {
    const hook = pick(
      [
        `${t} is not a chart. It's a signal. 🧵👇`,
        `Anon, wake up. ${t} just did something the timeline hasn't priced in yet 🧵`,
        `If you're not watching ${t} right now, this thread is your warning shot 🚨🧵`,
      ],
      seed,
    );
    return [
      hook,
      `1/ What is ${name}?\n\n${f(0, `A Solana-native play with a real product, not just a ticker`)} 🔥`,
      `2/ Why now?\n\n${f(1, `Narrative is heating up and early holders are still early`)}\n\nThe crowd is late. You don't have to be.`,
      `3/ The edge:\n\n→ ${f(2, "Fair launch, no team bags")}\n→ ${f(3, "Product live on day one")}\n→ Community that actually ships`,
      clip(
        `4/ NFA, DYOR — but ${t} has the one thing most launches don't: a reason to exist.\n\nBookmark this. Come back later. 🫡 ${tags.join(" ")}`.trim(),
      ),
    ].map((s) => clip(s));
  }

  if (input.tone === "institutional") {
    return [
      `Research note: ${name} (${t}) — thesis, catalysts and risk framework. A thread.`,
      `1/ Thesis\n\n${f(0, `${name} targets an underserved intersection of AI tooling and on-chain distribution`)}.`,
      `2/ Catalysts\n\n• ${f(1, "Product usage that compounds with holder count")}\n• ${f(2, "Transparent treasury mechanics")}${kw.length ? `\n• Key themes: ${kw.join(", ")}` : ""}`,
      `3/ Tokenomics & alignment\n\n${f(3, "Fair launch with 0% team allocation; revenue routed to infrastructure and public buyback")}.`,
      `4/ Risks\n\nEarly-stage liquidity, execution risk and broad market beta. Position sizing matters.\n\nNot investment advice. ${t}`,
    ].map((s) => clip(s));
  }

  // breaking
  return [
    `🚨 BREAKING: ${f(0, `${name} (${t}) goes live`)}`,
    `What we know so far:\n\n— ${f(1, "Launch confirmed on Pump.fun")}\n— ${f(2, "Studio product already usable in-browser")}\n— ${f(3, "Holders unlock Pro features on-chain")}`,
    `Why it matters: ${kw.length ? `the ${kw.slice(0, 2).join(" / ")} narrative` : "this narrative"} is moving fast, and ${t} is positioned at the center of it.`,
    `More as it develops. Turn on notifications. ⚡️ ${t} ${tags.join(" ")}`.trim(),
  ].map((s) => clip(s));
}
