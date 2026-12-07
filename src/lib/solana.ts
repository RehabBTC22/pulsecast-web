import { siteConfig, isCaLive } from "@/config/site";

type ParsedTokenAccount = {
  account: {
    data: {
      parsed?: { info?: { tokenAmount?: { uiAmount: number | null; uiAmountString?: string } } };
    };
  };
};

/**
 * Sum the owner's balance of the configured $PULSE mint via Solana JSON-RPC.
 * Filtering by mint works for both SPL Token and Token-2022 mints (Pump.fun).
 * Returns null when no CA is configured yet.
 */
export async function fetchPulseBalance(owner: string, signal?: AbortSignal): Promise<number | null> {
  if (!isCaLive()) return null;

  const res = await fetch(siteConfig.rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "getTokenAccountsByOwner",
      params: [
        owner,
        { mint: siteConfig.contractAddress },
        { encoding: "jsonParsed", commitment: "confirmed" },
      ],
    }),
  });

  if (!res.ok) throw new Error(`RPC ${res.status}`);
  const json = (await res.json()) as {
    result?: { value: ParsedTokenAccount[] };
    error?: { message: string };
  };
  if (json.error) throw new Error(json.error.message);

  return (json.result?.value ?? []).reduce((sum, acc) => {
    const amt = acc.account.data.parsed?.info?.tokenAmount;
    const v = amt?.uiAmountString ? Number(amt.uiAmountString) : amt?.uiAmount ?? 0;
    return sum + (Number.isFinite(v) ? v : 0);
  }, 0);
}
