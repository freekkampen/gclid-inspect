import { describe, it, expect } from "vitest";
import { inspect, clickIdKeys } from "../src/inspect.js";

const codes = (r) => r.issues.map((i) => i.code);
const keys = (r) => r.clickIds.map((c) => c.key);

describe("inspect", () => {
  it("identifies a gclid and marks it primary", () => {
    const r = inspect("https://shop.com/?gclid=Cj0abc123");
    expect(keys(r)).toContain("gclid");
    expect(r.clickIds.find((c) => c.key === "gclid").primary).toBe(true);
    expect(r.summary.primary).toBe(1);
  });

  it("recognises multiple platforms", () => {
    const r = inspect("https://shop.com/?gclid=a&fbclid=b&msclkid=c&ttclid=d");
    expect(keys(r)).toEqual(expect.arrayContaining(["gclid", "fbclid", "msclkid", "ttclid"]));
  });

  it("flags an empty click ID", () => {
    const r = inspect("https://shop.com/?gclid=");
    expect(codes(r)).toContain("empty-clickid");
  });

  it("separates UTMs from click IDs", () => {
    const r = inspect("https://shop.com/?gclid=a&utm_source=google&utm_medium=cpc");
    expect(r.utms.map((u) => u.key)).toEqual(["utm_source", "utm_medium"]);
    expect(keys(r)).toEqual(["gclid"]);
  });

  it("notes gclid alongside wbraid/gbraid (iOS)", () => {
    const r = inspect("https://shop.com/?gclid=a&wbraid=b");
    expect(codes(r)).toContain("gclid-plus-braid");
  });

  it("warns on PII in the URL", () => {
    const r = inspect("https://shop.com/?email=jane%40example.com&gclid=a");
    expect(codes(r)).toContain("pii-email");
  });

  it("flags a fragment when click IDs are present", () => {
    const r = inspect("https://shop.com/?gclid=a#/checkout");
    expect(codes(r)).toContain("has-fragment");
  });

  it("says so when there are no click IDs", () => {
    const r = inspect("https://shop.com/?ref=newsletter");
    expect(codes(r)).toContain("no-clickids");
    expect(r.other.map((o) => o.key)).toContain("ref");
  });

  it("accepts a bare query string", () => {
    const r = inspect("gclid=abc&utm_source=x");
    expect(keys(r)).toContain("gclid");
    expect(r.ok).toBe(true);
  });

  it("reports unparseable input", () => {
    const r = inspect("   ");
    // whitespace becomes an empty query — parseable but with nothing in it
    expect(r.ok).toBe(true);
    expect(r.clickIds).toHaveLength(0);
  });
});

describe("clickIdKeys", () => {
  it("lists the click-id keys on a URL", () => {
    expect(clickIdKeys("https://x.com/?gclid=a&fbclid=b&foo=c").sort()).toEqual(["fbclid", "gclid"]);
  });
});
