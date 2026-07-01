#!/usr/bin/env node
// gclid-inspect — inspect the ad click IDs on a URL, and check they survive
// the landing-page redirects.
//
//   gclid-inspect "https://shop.com/?gclid=abc&utm_source=google"
//   gclid-inspect --follow "https://shop.com/?gclid=abc"   # chase redirects
//   echo "$URL" | gclid-inspect
//   gclid-inspect --json "https://shop.com/?gclid=abc"
//
// Exit codes: 0 = ok, 1 = a problem worth failing on (empty/dropped click ID),
// 2 = bad usage. CI-friendly.

import { inspect } from "../src/inspect.js";
import { follow } from "../src/follow.js";
import { formatInspect, formatFollow } from "../src/format.js";
import { readFile } from "node:fs/promises";

const HELP = `gclid-inspect — inspect ad click IDs on a URL

Usage:
  gclid-inspect [options] "<url>"
  echo "<url>" | gclid-inspect

Options:
  --follow       Follow HTTP redirects and report which click IDs survive.
  --json         Output as JSON.
  -h, --help     Show this help.
  -v, --version  Show version.

Recognises gclid, wbraid, gbraid, gclsrc, dclid, srsltid, fbclid, msclkid,
ttclid, twclid, li_fat_id, epik, yclid and more, plus UTMs. --follow only
chases HTTP 3xx redirects (not meta-refresh or JavaScript).`;

function parseArgs(argv) {
  const o = { follow: false, json: false, args: [] };
  for (const a of argv) {
    if (a === "--follow") o.follow = true;
    else if (a === "--json") o.json = true;
    else if (a === "-h" || a === "--help") o.help = true;
    else if (a === "-v" || a === "--version") o.version = true;
    else if (a.startsWith("--")) o.unknown = a;
    else o.args.push(a);
  }
  return o;
}

async function readStdin() {
  const chunks = [];
  for await (const c of process.stdin) chunks.push(c);
  return Buffer.concat(chunks).toString("utf8").trim();
}

async function version() {
  try {
    const pkg = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
    return pkg.version;
  } catch { return "unknown"; }
}

async function run() {
  const o = parseArgs(process.argv.slice(2));
  if (o.help) { process.stdout.write(HELP + "\n"); return 0; }
  if (o.version) { process.stdout.write((await version()) + "\n"); return 0; }
  if (o.unknown) { process.stderr.write(`Unknown option: ${o.unknown}\n\n${HELP}\n`); return 2; }

  let url = o.args[0];
  if (!url) {
    if (process.stdin.isTTY) { process.stderr.write("No URL given.\n\n" + HELP + "\n"); return 2; }
    url = await readStdin();
  }
  if (!url) { process.stderr.write("Empty input.\n"); return 2; }

  const result = inspect(url);
  let followResult = null;
  if (o.follow) followResult = await follow(url);

  if (o.json) {
    process.stdout.write(JSON.stringify(followResult ? { ...result, follow: followResult } : result, null, 2) + "\n");
  } else {
    process.stdout.write(formatInspect(result) + "\n");
    if (followResult) process.stdout.write(formatFollow(followResult) + "\n");
  }

  const hasEmpty = result.issues.some((i) => i.code === "empty-clickid");
  const dropped = followResult && followResult.ok && followResult.dropped.length > 0;
  if (!result.ok || hasEmpty || dropped) return 1;
  return 0;
}

run().then((code) => process.exit(code)).catch((e) => {
  process.stderr.write(`gclid-inspect: ${e.stack || e.message}\n`);
  process.exit(2);
});
