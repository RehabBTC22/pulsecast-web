"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { siteConfig, type Tier } from "@/config/site";
import { fetchPulseBalance } from "@/lib/solana";

/* Minimal typings for injected Solana providers (Phantom / Solflare). */
type PublicKeyLike = { toString(): string };
type InjectedProvider = {
  isPhantom?: boolean;
  isSolflare?: boolean;
  publicKey?: PublicKeyLike | null;
  isConnected?: boolean;
  connect(opts?: { onlyIfTrusted?: boolean }): Promise<unknown>;
  disconnect(): Promise<void>;
  on?(event: string, handler: (...args: unknown[]) => void): void;
  off?(event: string, handler: (...args: unknown[]) => void): void;
  removeListener?(event: string, handler: (...args: unknown[]) => void): void;
};

declare global {
  interface Window {
    phantom?: { solana?: InjectedProvider };
    solana?: InjectedProvider;
    solflare?: InjectedProvider;
  }
}

export type WalletName = "Phantom" | "Solflare";

export const WALLETS: { name: WalletName; url: string }[] = [
  { name: "Phantom", url: "https://phantom.app/" },
  { name: "Solflare", url: "https://solflare.com/" },
];

function getProvider(name: WalletName): InjectedProvider | undefined {
  if (typeof window === "undefined") return undefined;
  if (name === "Phantom") {
    const p = window.phantom?.solana ?? window.solana;
    return p?.isPhantom ? p : undefined;
  }
  return window.solflare?.isSolflare ? window.solflare : undefined;
}

type BalanceStatus = "idle" | "loading" | "ok" | "error" | "no-ca";

type WalletState = {
  address: string | null;
  walletName: WalletName | null;
  connecting: boolean;
  balance: number | null;
  balanceStatus: BalanceStatus;
  tier: Tier;
  error: string | null;
  installed: Record<WalletName, boolean>;
  connect(name: WalletName): Promise<void>;
  disconnect(): Promise<void>;
  refreshBalance(): Promise<void>;
};

const WalletContext = createContext<WalletState | null>(null);
const STORAGE_KEY = "pulsecast:wallet";
const POLL_MS = 30_000;

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [walletName, setWalletName] = useState<WalletName | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [balance, setBalance] = useState<number | null>(null);
  const [balanceStatus, setBalanceStatus] = useState<BalanceStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [installed, setInstalled] = useState<Record<WalletName, boolean>>({
    Phantom: false,
    Solflare: false,
  });
  const providerRef = useRef<InjectedProvider | null>(null);

  const readKey = (p: InjectedProvider) => p.publicKey?.toString() ?? null;

  const attach = useCallback((p: InjectedProvider, name: WalletName) => {
    providerRef.current = p;
    setWalletName(name);
    setAddress(readKey(p));
    window.localStorage.setItem(STORAGE_KEY, name);
  }, []);

  const connect = useCallback(
    async (name: WalletName) => {
      setError(null);
      const p = getProvider(name);
      if (!p) {
        window.open(WALLETS.find((w) => w.name === name)?.url, "_blank", "noopener");
        setError(`${name} not detected — opened install page.`);
        return;
      }
      setConnecting(true);
      try {
        await p.connect();
        attach(p, name);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Connection rejected");
      } finally {
        setConnecting(false);
      }
    },
    [attach],
  );

  const disconnect = useCallback(async () => {
    try {
      await providerRef.current?.disconnect();
    } catch {
      /* ignore */
    }
    providerRef.current = null;
    setAddress(null);
    setWalletName(null);
    setBalance(null);
    setBalanceStatus("idle");
    window.localStorage.removeItem(STORAGE_KEY);
  }, []);

  // Detect providers + silent reconnect (client only ⇒ no hydration mismatch).
  useEffect(() => {
    const detect = () =>
      setInstalled({ Phantom: !!getProvider("Phantom"), Solflare: !!getProvider("Solflare") });
    detect();
    const t = window.setTimeout(detect, 800); // extensions may inject late

    const last = window.localStorage.getItem(STORAGE_KEY) as WalletName | null;
    if (last) {
      const p = getProvider(last);
      if (p) {
        const opts = last === "Phantom" ? { onlyIfTrusted: true } : undefined;
        p.connect(opts)
          .then(() => readKey(p) && attach(p, last))
          .catch(() => window.localStorage.removeItem(STORAGE_KEY));
      }
    }
    return () => window.clearTimeout(t);
  }, [attach]);

  // Provider events (account switch / disconnect from extension UI).
  useEffect(() => {
    const p = providerRef.current;
    if (!p || !walletName) return;
    const onAccount = () => {
      const k = readKey(p);
      if (k) setAddress(k);
      else void disconnect();
    };
    const onDisconnect = () => {
      setAddress(null);
      setWalletName(null);
      setBalance(null);
      setBalanceStatus("idle");
    };
    p.on?.("accountChanged", onAccount);
    p.on?.("disconnect", onDisconnect);
    return () => {
      const off = p.off ?? p.removeListener;
      off?.call(p, "accountChanged", onAccount);
      off?.call(p, "disconnect", onDisconnect);
    };
  }, [walletName, disconnect]);

  const refreshBalance = useCallback(async () => {
    if (!address) return;
    setBalanceStatus((s) => (s === "ok" ? s : "loading"));
    try {
      const b = await fetchPulseBalance(address);
      if (b === null) {
        setBalance(null);
        setBalanceStatus("no-ca");
      } else {
        setBalance(b);
        setBalanceStatus("ok");
      }
    } catch {
      setBalanceStatus("error");
    }
  }, [address]);

  // Live balance: on connect + polling.
  useEffect(() => {
    if (!address) return;
    void refreshBalance();
    const id = window.setInterval(() => void refreshBalance(), POLL_MS);
    return () => window.clearInterval(id);
  }, [address, refreshBalance]);

  const tier: Tier = useMemo(() => {
    if (balance === null) return "explorer";
    if (balance >= siteConfig.gates.syndicate) return "syndicate";
    if (balance >= siteConfig.gates.pro) return "pro";
    return "explorer";
  }, [balance]);

  const value = useMemo<WalletState>(
    () => ({
      address,
      walletName,
      connecting,
      balance,
      balanceStatus,
      tier,
      error,
      installed,
      connect,
      disconnect,
      refreshBalance,
    }),
    [address, walletName, connecting, balance, balanceStatus, tier, error, installed, connect, disconnect, refreshBalance],
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside <WalletProvider>");
  return ctx;
}

export const isPremium = (tier: Tier) => tier === "pro" || tier === "syndicate";
