# gclid-inspect

Inspect the ad click IDs and tracking parameters on a URL, `gclid`, `wbraid`, `gbraid`, `fbclid`, `msclkid`, `ttclid` and more, and check whether they **survive the landing-page redirects**. That last part catches the most common attribution bug there is: a redirect on the landing page that quietly strips the query string, so the click ID never reaches your tag and the conversion goes unattributed.

Zero runtime dependencies. Node 18+. Made by [Freek Kampen](https://freekkampen.com).

## Install

```bash
npm install -g gclid-inspect
# or run once:
npx gclid-inspect "https://shop.com/?gclid=abc"
```

## Use

```bash
gclid-inspect "https://shop.com/?gclid=abc&utm_source=google&utm_medium=cpc"
gclid-inspect --follow "https://shop.com/?gclid=abc"   # chase HTTP redirects
echo "$URL" | gclid-inspect
gclid-inspect --json "https://shop.com/?gclid=abc"     # for scripts/CI
```

### What you get

```
$ gclid-inspect "https://shop.com/?gclid=Cj0abc&utm_source=google&utm_medium=cpc"
Click IDs
  gclid  Google Ads  primary
    = Cj0abc
    Google Ads click identifier. Set on ad clicks when auto-tagging is on. The
    key you match on for conversion import and Enhanced Conversions.

UTMs
  utm_source = google
  utm_medium = cpc
```

### The redirect-survival check

```
$ gclid-inspect --follow "https://shop.com/?gclid=Cj0abc"
...
Redirect chain
  301 https://shop.com/?gclid=Cj0abc
  ↓
  200 https://www.shop.com/

  ✗ dropped by a redirect: gclid
  A redirect is stripping the query string. Fix it to preserve the query
  params, or move the redirect before the ad landing URL.
```

That `www` redirect throwing away the query string is a real, common, and expensive bug. This is the fast way to catch it.

## Recognised parameters

Google Ads (`gclid`, `gclsrc`, `wbraid`, `gbraid`, `gad_source`, `gad_campaignid`), Google Display/CM360 (`dclid`), Merchant Center (`srsltid`), Meta (`fbclid`), Microsoft/Bing (`msclkid`), TikTok (`ttclid`), X (`twclid`), LinkedIn (`li_fat_id`), Pinterest (`epik`), Snapchat (`sccid`), Yandex (`yclid`), Taboola (`tblci`), Outbrain (`obclid`), the GA cross-domain linker (`_gl`), and all UTM parameters. Primary conversion identifiers are marked as such.

It also flags: empty click IDs (stripped upstream), raw PII in the URL (emails, phone numbers), and a `#fragment` sitting after a click ID (single-page apps sometimes drop query params before the tag reads them).

## Use it as a library

```js
import { inspect } from "gclid-inspect";
const r = inspect("https://shop.com/?gclid=abc&utm_source=google");
// r.clickIds, r.utms, r.issues, r.summary
```

## Scope

`--follow` chases **HTTP 3xx redirects only**. Client-side redirects (meta-refresh, JavaScript) and query-stripping that happens in the browser won't show up here, use DevTools or a real browser session for those. This tool is the fast, scriptable first check.

## License

MIT © Freek Kampen
