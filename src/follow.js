// Redirect-survival check. Follows the HTTP redirect chain from a starting URL
// and reports which click IDs make it to the final landing URL. This is the
// classic "why is my gclid gone?" bug: a redirect on the landing page (http→https,
// www→non-www, a marketing redirect, a consent wall) that drops the query string.
//
// Limitation: only HTTP 3xx redirects are followed. Client-side redirects
// (meta-refresh, JavaScript) and query-stripping that happens in the browser
// won't show here — use a real browser/DevTools for those.

import { clickIdKeys } from "./inspect.js";

export async function follow(startUrl, { maxHops = 10, timeoutMs = 10000 } = {}) {
  const hops = [];
  let current;
  try {
    current = new URL(startUrl).toString();
  } catch {
    return { ok: false, error: "Starting value is not a valid absolute URL (a redirect check needs a full https://… URL).", hops: [], finalUrl: startUrl, kept: [], dropped: [] };
  }

  for (let i = 0; i < maxHops; i++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let res;
    try {
      res = await fetch(current, { method: "GET", redirect: "manual", signal: controller.signal, headers: { "user-agent": "gclid-inspect (+https://github.com/freekkampen/gclid-inspect)" } });
    } catch (e) {
      clearTimeout(timer);
      hops.push({ url: current, error: e.name === "AbortError" ? `timed out after ${timeoutMs}ms` : String(e.message || e) });
      return { ok: false, error: "Request failed mid-chain.", hops, finalUrl: current, kept: [], dropped: [] };
    }
    clearTimeout(timer);
    try { await res.body?.cancel(); } catch { /* ignore */ }

    const status = res.status;
    const location = res.headers.get("location");
    hops.push({ url: current, status, location: location || null });

    if (status >= 300 && status < 400 && location) {
      current = new URL(location, current).toString();
      continue;
    }
    break;
  }

  const truncated = hops.length >= maxHops && hops[hops.length - 1]?.location;
  const before = clickIdKeys(startUrl);
  const after = clickIdKeys(current);
  const kept = before.filter((k) => after.includes(k));
  const dropped = before.filter((k) => !after.includes(k));

  return { ok: true, hops, finalUrl: current, kept, dropped, truncated: !!truncated };
}
