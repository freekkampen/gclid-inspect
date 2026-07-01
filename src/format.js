// Human-readable rendering. ANSI colours, zero deps. Honour NO_COLOR / non-TTY.

const useColor = process.env.NO_COLOR == null && process.stdout.isTTY;
const c = (code) => (s) => (useColor ? `\x1b[${code}m${s}\x1b[0m` : s);
const red = c("31");
const yellow = c("33");
const blue = c("34");
const green = c("32");
const dim = c("2");
const bold = c("1");

const MARK = { error: red("✗"), warn: yellow("▲"), info: blue("i") };

export function formatInspect(r) {
  const out = [];
  if (!r.ok) {
    out.push(red("✗ ") + (r.issues?.[0]?.message || "Could not parse input."));
    return out.join("\n");
  }

  out.push(bold("Click IDs"));
  if (r.clickIds.length === 0) {
    out.push(dim("  none found"));
  } else {
    for (const ci of r.clickIds) {
      const tag = ci.primary ? green("primary") : dim("aux");
      const val = ci.empty ? red("(empty)") : ci.value;
      out.push(`  ${bold(ci.key)}  ${dim(ci.platform)}  ${tag}`);
      out.push(`    ${dim("=")} ${val}`);
      out.push(`    ${dim(ci.desc)}`);
    }
  }

  if (r.utms.length) {
    out.push("");
    out.push(bold("UTMs"));
    for (const u of r.utms) out.push(`  ${u.key} ${dim("=")} ${u.value}`);
  }

  if (r.other.length) {
    out.push("");
    out.push(dim(`Other params: ${r.other.map((o) => o.key).join(", ")}`));
  }

  if (r.issues.length) {
    out.push("");
    for (const f of r.issues) out.push(`  ${MARK[f.level]} ${f.message}`);
  }
  return out.join("\n");
}

export function formatFollow(f) {
  const out = [];
  out.push("");
  out.push(bold("Redirect chain"));
  if (!f.ok && !f.hops.length) {
    out.push("  " + red(f.error || "failed"));
    return out.join("\n");
  }
  f.hops.forEach((h, i) => {
    const arrow = i === 0 ? "" : dim("  ↓") + "\n";
    if (h.error) {
      out.push(`${arrow}  ${red("✗ " + h.error)}`);
      out.push(`    ${dim(h.url)}`);
    } else {
      const code = h.status >= 300 && h.status < 400 ? yellow(String(h.status)) : (h.status >= 400 ? red(String(h.status)) : green(String(h.status)));
      out.push(`${arrow}  ${code} ${h.url}`);
    }
  });
  if (f.truncated) out.push("  " + yellow("… stopped at the redirect limit (chain may be longer)."));

  out.push("");
  if (f.dropped.length === 0 && f.kept.length) {
    out.push("  " + green(`✓ all click IDs survived: ${f.kept.join(", ")}`));
  } else if (f.dropped.length) {
    out.push("  " + red(`✗ dropped by a redirect: ${f.dropped.join(", ")}`));
    if (f.kept.length) out.push("  " + green(`✓ kept: ${f.kept.join(", ")}`));
    out.push("  " + dim("A redirect is stripping the query string. Fix it to preserve the query params, or move the redirect before the ad landing URL."));
  } else {
    out.push("  " + dim("No click IDs on the starting URL to track."));
  }
  return out.join("\n");
}
