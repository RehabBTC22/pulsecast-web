/**
 * ──────────────────────────────────────────────────────────────
 *  PULSECAST AI — central configuration
 *  Edit this one file (or the matching NEXT_PUBLIC_* env vars)
 *  to rebrand, set the CA after launch, or change gate thresholds.
 * ──────────────────────────────────────────────────────────────
 */

const env = (value: string | undefined, fallback: string) =>
  value && value.trim().length > 0 ? value.trim() : fallback;

/**
 * ★ LAUNCH: replace LIVE_CA_HERE with the $PULSE mint address (Pump.fun CA).
 * While it is not a valid Solana address the site shows "CA COMING SOON".
 * A valid NEXT_PUBLIC_TOKEN_CA env var still takes precedence over this value.
 */
const LIVE_CA = "CXwiKhWXdwobSN9mEigiMSVyBnGVq8gZ5BnL6Ve6G56q";

const pickCa = (...candidates: (string | undefined)[]) =>
  candidates.map((c) => c?.trim() ?? "").find((c) => isValidSolanaAddress(c)) ?? "SOON";

const num = (value: string | undefined, fallback: number) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

export const siteConfig = {
  name: "PULSECAST AI",
  shortName: "PULSECAST",
  domain: "pulsecast.ai",
  tokenName: "Pulsecast",
  ticker: "$PULSE",
  network: "Solana",
  launchpad: "Pump.fun",
  description:
    "Token-gated AI media & alpha micro-studio on Solana. Generate X threads, AI voiceovers and glassmorphic launch cards in seconds — free to try, unlocked by $PULSE.",

  /** SPL mint address. Empty or "SOON" ⇒ "LAUNCHING ON PUMP.FUN — CA COMING SOON" badge. */
  contractAddress: pickCa(process.env.NEXT_PUBLIC_TOKEN_CA, LIVE_CA),

  /** Public treasury wallet used for buyback & burn. */
  treasuryAddress: env(process.env.NEXT_PUBLIC_TREASURY_ADDRESS, ""),

  rpcUrl: env(
    process.env.NEXT_PUBLIC_SOLANA_RPC_URL,
    "https://api.mainnet-beta.solana.com",
  ),

  /** Token-gate thresholds, in whole $PULSE tokens. */
  gates: {
    pro: num(process.env.NEXT_PUBLIC_PRO_THRESHOLD, 100_000),
    syndicate: num(process.env.NEXT_PUBLIC_SYNDICATE_THRESHOLD, 1_000_000),
  },

  /** Free (no-wallet) daily generation limit. */
  freeDailyLimit: 3,

  links: {
    x: env(process.env.NEXT_PUBLIC_X_URL, "https://x.com/pulsecastai"),
    telegram: env(process.env.NEXT_PUBLIC_TELEGRAM_URL, "https://t.me/pulsecastai"),
    pumpfun: env(process.env.NEXT_PUBLIC_PUMPFUN_URL, "https://pump.fun"),
    dexscreener: env(
      process.env.NEXT_PUBLIC_DEXSCREENER_URL,
      "https://dexscreener.com/solana",
    ),
  },
} as const;

function isValidSolanaAddress(value: string) {
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value);
}
export { isValidSolanaAddress };

/** True once a real mint address has been configured. */
export const isCaLive = () => isValidSolanaAddress(siteConfig.contractAddress);

/** Pump.fun coin page if CA is live, otherwise the configured launchpad link. */
export const buyUrl = () =>
  isCaLive()
    ? `https://pump.fun/coin/${siteConfig.contractAddress}`
    : siteConfig.links.pumpfun;

/** DexScreener token page if CA is live, otherwise the configured link. */
export const dexUrl = () =>
  isCaLive()
    ? `https://dexscreener.com/solana/${siteConfig.contractAddress}`
    : siteConfig.links.dexscreener;

export const shortAddress = (a: string, n = 4) =>
  a.length > n * 2 + 3 ? `${a.slice(0, n)}…${a.slice(-n)}` : a;

export type Tier = "explorer" | "pro" | "syndicate";
