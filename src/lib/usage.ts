"use client";

import { useCallback, useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { isPremium, useWallet } from "@/lib/wallet";

const KEY = "pulsecast:usage";
const TOTAL_KEY = "pulsecast:total";
const today = () => new Date().toISOString().slice(0, 10);

function read(): { date: string; count: number } {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
    if (raw && raw.date === today()) return raw;
  } catch {
    /* ignore */
  }
  return { date: today(), count: 0 };
}

const EVENT = "pulsecast:usage-change";

/** Free-tier daily generation limit (local, per browser). Premium tiers are unlimited. */
export function useUsage() {
  const { tier } = useWallet();
  const premium = isPremium(tier);
  const [used, setUsed] = useState(0);
  const [total, setTotal] = useState(0);

  const sync = useCallback(() => {
    setUsed(read().count);
    setTotal(Number(window.localStorage.getItem(TOTAL_KEY) ?? 0));
  }, []);

  useEffect(() => {
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [sync]);

  const limit = siteConfig.freeDailyLimit;
  const remaining = premium ? Infinity : Math.max(0, limit - used);

  /** Returns false if the free limit is exhausted. */
  const consume = useCallback(() => {
    const cur = read();
    if (!premium && cur.count >= limit) return false;
    window.localStorage.setItem(KEY, JSON.stringify({ date: cur.date, count: cur.count + 1 }));
    window.localStorage.setItem(
      TOTAL_KEY,
      String(Number(window.localStorage.getItem(TOTAL_KEY) ?? 0) + 1),
    );
    window.dispatchEvent(new Event(EVENT));
    return true;
  }, [premium, limit]);

  return { premium, used, limit, remaining, consume, total };
}
