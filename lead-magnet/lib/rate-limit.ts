import { RATE } from "./limits";

type Store = { hits: Map<string, number[]>; day: string; dayCount: number };

// In-memory, so it is per serverless instance: a speed bump, not a hard cap.
// Swap for a shared store (Upstash/Vercel KV) before relying on it at scale.
const g = globalThis as unknown as { __pigeonTryLimiter?: Store };
const store: Store = (g.__pigeonTryLimiter ??= { hits: new Map(), day: "", dayCount: 0 });

const HOUR = 3_600_000;
const DAY = 86_400_000;

export type RateResult =
  | { ok: true }
  | { ok: false; reason: "ip" | "global"; retryAfterSec: number };

export function checkRateLimit(ip: string, now = Date.now()): RateResult {
  const today = new Date(now).toISOString().slice(0, 10);
  if (store.day !== today) {
    store.day = today;
    store.dayCount = 0;
  }
  if (store.dayCount >= RATE.globalPerDay) {
    const midnight = Date.UTC(
      new Date(now).getUTCFullYear(),
      new Date(now).getUTCMonth(),
      new Date(now).getUTCDate() + 1,
    );
    return { ok: false, reason: "global", retryAfterSec: Math.ceil((midnight - now) / 1000) };
  }

  const recent = (store.hits.get(ip) ?? []).filter((t) => now - t < DAY);
  const lastHour = recent.filter((t) => now - t < HOUR);
  if (lastHour.length >= RATE.perIpPerHour) {
    return { ok: false, reason: "ip", retryAfterSec: Math.ceil((lastHour[0] + HOUR - now) / 1000) };
  }
  if (recent.length >= RATE.perIpPerDay) {
    return { ok: false, reason: "ip", retryAfterSec: Math.ceil((recent[0] + DAY - now) / 1000) };
  }

  recent.push(now);
  store.hits.set(ip, recent);
  store.dayCount++;

  if (store.hits.size > 5000) {
    store.hits.forEach((times, key) => {
      if (now - times[times.length - 1] >= DAY) store.hits.delete(key);
    });
  }
  return { ok: true };
}

const refunds = new Map<string, number>();
const MAX_REFUNDS_PER_IP = 2;

export function refundRateLimit(ip: string) {
  const used = refunds.get(ip) ?? 0;
  if (used >= MAX_REFUNDS_PER_IP) return;
  refunds.set(ip, used + 1);
  // Per-IP only: the global spend counter is never decremented.
  store.hits.get(ip)?.pop();
}

export function formatWait(seconds: number): string {
  if (seconds < 90) return "a minute";
  const minutes = Math.ceil(seconds / 60);
  if (minutes < 90) return `${minutes} minutes`;
  return `${Math.ceil(minutes / 60)} hours`;
}
