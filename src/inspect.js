// Core, synchronous. Parse a URL (or a bare query string) and report the ad
// click IDs, UTM parameters, and anything worth flagging. No I/O — import
// { inspect } to use it in code. The redirect-survival check lives in follow.js.

import { CLICK_IDS, UTM_PARAMS, EMAIL_RE, PHONE_RE } from "./clickids.js";

function toURL(input) {
  try {
    return new URL(input);
  } catch {
    // Allow a bare query string ("gclid=abc&utm_source=x") or a scheme-less URL.
    try {
      return new URL("https://example.invalid/?" + String(input).replace(/^[?]/, ""));
    } catch {
      return null;
    }
  }
}

/** Click-ID keys present on a URL (used by the redirect-survival check). */
export function clickIdKeys(input) {
  const u = toURL(input);
  if (!u) return [];
  return Object.keys(CLICK_IDS).filter((k) => u.searchParams.has(k));
}

/**
 * @returns {{ ok:boolean, url:string, clickIds:Array, utms:Array, other:Array,
 *   issues:Array, summary:{clickIds:number, primary:number, utms:number} }}
 */
export function inspect(input) {
  const u = toURL(input);
  if (!u) {
    return { ok: false, url: String(input), clickIds: [], utms: [], other: [], issues: [{ level: "error", code: "unparseable", message: "Not a parseable URL or query string." }], summary: { clickIds: 0, primary: 0, utms: 0 } };
  }

  const params = u.searchParams;
  const clickIds = [];
  const utms = [];
  const other = [];
  const issues = [];

  for (const [key, meta] of Object.entries(CLICK_IDS)) {
    if (!params.has(key)) continue;
    const value = params.get(key);
    clickIds.push({ key, value, platform: meta.platform, primary: meta.primary, desc: meta.desc, empty: value === "" });
    if (value === "") {
      issues.push({ level: "error", code: "empty-clickid", message: `\`${key}\` is present but empty — the value has been stripped somewhere upstream.` });
    }
  }

  for (const key of UTM_PARAMS) {
    if (params.has(key)) utms.push({ key, value: params.get(key) });
  }

  const known = new Set([...Object.keys(CLICK_IDS), ...UTM_PARAMS]);
  const seenPii = new Set();
  for (const [key, value] of params) {
    if (!known.has(key)) other.push({ key, value });
    if (!seenPii.has(key) && EMAIL_RE.test(value)) {
      issues.push({ level: "warn", code: "pii-email", message: `\`${key}\` holds what looks like an email address. Raw PII in a URL leaks into referrers, logs, and analytics.` });
      seenPii.add(key);
    } else if (!seenPii.has(key) && PHONE_RE.test(value.trim()) && value.replace(/\D/g, "").length >= 8) {
      issues.push({ level: "warn", code: "pii-phone", message: `\`${key}\` looks like a phone number in the URL (PII).` });
      seenPii.add(key);
    }
  }

  if (u.hash && clickIds.length) {
    issues.push({ level: "info", code: "has-fragment", message: "URL carries a #fragment. Single-page-app routing sometimes drops query params before the tag reads them — confirm the click ID reaches GA/gtag." });
  }
  if (clickIds.length === 0) {
    issues.push({ level: "info", code: "no-clickids", message: "No known ad click IDs on this URL." });
  }
  if (params.has("gclid") && (params.has("wbraid") || params.has("gbraid"))) {
    issues.push({ level: "info", code: "gclid-plus-braid", message: "Both gclid and wbraid/gbraid are present — normal for iOS traffic. Make sure your conversion import handles all of them, not just gclid." });
  }

  return {
    ok: true,
    url: u.toString(),
    clickIds,
    utms,
    other,
    issues,
    summary: { clickIds: clickIds.length, primary: clickIds.filter((c) => c.primary && !c.empty).length, utms: utms.length },
  };
}
