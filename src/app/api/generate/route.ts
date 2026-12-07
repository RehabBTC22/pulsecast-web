import { NextResponse } from "next/server";

export const runtime = "nodejs";

const TONE_PROMPT: Record<string, string> = {
  degen: "high-energy crypto-twitter degen hype, emojis allowed, punchy",
  institutional: "measured institutional research note, thesis/catalysts/risks, no hype",
  breaking: "urgent breaking-news wire style, short declarative lines",
};

/**
 * Optional server-side generation. Returns { fallback: true } when OPENAI_API_KEY
 * is not set, in which case the client uses the in-browser engine.
 */
export async function POST(req: Request) {
  const key = process.env.OPENAI_API_KEY;
  // 200 + fallback flag (not an error status) so the browser console stays clean.
  if (!key) return NextResponse.json({ posts: null, fallback: true });

  let body: { name?: string; ticker?: string; notes?: string; tone?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad-request" }, { status: 400 });
  }

  const name = String(body.name ?? "").slice(0, 80);
  const ticker = String(body.ticker ?? "").slice(0, 16);
  const notes = String(body.notes ?? "").slice(0, 2000);
  const tone = TONE_PROMPT[body.tone ?? ""] ?? TONE_PROMPT.degen;

  try {
    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.9,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              'You write X (Twitter) threads for crypto projects. Reply ONLY with JSON: {"posts": string[]} — 4 to 5 posts, each under 270 characters. Never promise returns; end with a short NFA/DYOR note when appropriate.',
          },
          {
            role: "user",
            content: `Token: ${name} ($${ticker.replace(/^\$/, "")})\nTone: ${tone}\nNotes:\n${notes}`,
          },
        ],
      }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!r.ok) return NextResponse.json({ error: "upstream" }, { status: 502 });
    const data = await r.json();
    const parsed = JSON.parse(data.choices?.[0]?.message?.content ?? "{}");
    const posts = Array.isArray(parsed.posts)
      ? parsed.posts.filter((p: unknown) => typeof p === "string").slice(0, 6)
      : [];
    if (!posts.length) return NextResponse.json({ error: "empty" }, { status: 502 });
    return NextResponse.json({ posts, source: "openai" });
  } catch {
    return NextResponse.json({ error: "upstream" }, { status: 502 });
  }
}
