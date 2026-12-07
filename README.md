# PULSECAST AI ($PULSE)

Token-gated AI media & alpha micro-studio on Solana. Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Framer Motion.

## Quick start

```bash
npm install
cp .env.example .env.local   # optional
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```

## Configuration — one file

Everything brand/launch-related lives in **`src/config/site.ts`** (each value can also be overridden by the matching `NEXT_PUBLIC_*` env var, see `.env.example`):

| Setting | Effect |
|---|---|
| `contractAddress` / `NEXT_PUBLIC_TOKEN_CA` | Empty or `SOON` → "LAUNCHING ON PUMP.FUN — CA COMING SOON" badge. A valid Solana address → copyable CA capsule, Pump.fun buy links point to the coin page, wallet balances are read on-chain. |
| `treasuryAddress` | Copyable treasury wallet in the Tokenomics section. |
| `gates.pro` / `gates.syndicate` | Token-gate thresholds (default 100,000 / 1,000,000). |
| `links.*` | X, Telegram, Pump.fun, DexScreener. |
| `rpcUrl` / `NEXT_PUBLIC_SOLANA_RPC_URL` | Defaults to mainnet-beta. **Use a dedicated RPC (Helius, QuickNode, Triton…) in production** — the public endpoint rate-limits and often rejects browser requests. |

`NEXT_PUBLIC_*` values are inlined at build time — redeploy after changing them on Vercel.

## How it works

- **Wallets** — direct Phantom / Solflare provider integration (`src/lib/wallet.tsx`), client-only so there is no SSR/hydration mismatch. Balance = sum of the owner's token accounts for the configured mint via `getTokenAccountsByOwner` (works for SPL Token and Token-2022 mints), refreshed every 30 s.
- **X thread generator** — calls `/api/generate` (OpenAI, only if `OPENAI_API_KEY` is set); otherwise falls back to the in-browser template engine (`src/lib/thread-engine.ts`).
- **Voiceover** — Web Speech API (`speechSynthesis`), chunked by sentence to avoid Chrome's long-utterance cutoff. The waveform is animated from word-boundary events (the browser doesn't expose the raw TTS audio stream). The "Script pack" download is a Markdown file with script, teleprompter cut and SSML.
- **Launch cards** — pure HTML5 Canvas (`src/lib/card-renderer.ts`). Explorer: 1920×1080 with watermark. Pro: 3840×2160, no watermark, Gold/Neon themes. Syndicate: custom logo upload.
- **Free limit** — 3 generations/day, tracked in `localStorage` (a client-side soft limit, not an enforcement mechanism).

## Deploy to Vercel

Import the repo, set env vars from `.env.example`, deploy. No database required.
