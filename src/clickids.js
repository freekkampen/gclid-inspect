// The click-ID registry. One entry per known ad/tracking parameter: which
// platform owns it, what it's for, and whether it's a primary conversion
// identifier (the thing you must not lose between the ad click and the
// conversion). Kept accurate on purpose — this is the reference.

export const CLICK_IDS = {
  gclid: {
    platform: "Google Ads",
    primary: true,
    desc: "Google Ads click identifier. Set on ad clicks when auto-tagging is on. The key you match on for conversion import and Enhanced Conversions.",
  },
  gclsrc: {
    platform: "Google Ads",
    primary: false,
    desc: "Describes the source of the gclid (e.g. aw.ds). Rides along with gclid; not a standalone identifier.",
  },
  wbraid: {
    platform: "Google Ads",
    primary: true,
    desc: "iOS/ATT-era click ID for web conversions from app ad traffic. Aggregated and privacy-preserving — not usable for user-level matching.",
  },
  gbraid: {
    platform: "Google Ads",
    primary: true,
    desc: "iOS/ATT-era click ID for app conversions from web ad traffic. Aggregated and privacy-preserving.",
  },
  gad_source: {
    platform: "Google Ads",
    primary: false,
    desc: "Newer Google Ads parameter identifying the click's source/surface. Informational; not a conversion key.",
  },
  gad_campaignid: {
    platform: "Google Ads",
    primary: false,
    desc: "Newer Google Ads parameter carrying the campaign ID.",
  },
  dclid: {
    platform: "Google Display / CM360",
    primary: true,
    desc: "Click ID for Display & Video 360 / Campaign Manager 360 (display/video buys).",
  },
  srsltid: {
    platform: "Google Merchant Center",
    primary: false,
    desc: "Appended by Google to Shopping / free-listing product links. Not an ad conversion key — can create attribution noise if you don't strip it in reporting.",
  },
  fbclid: {
    platform: "Meta (Facebook/Instagram)",
    primary: true,
    desc: "Meta click ID. Used by the Pixel and Conversions API for attribution and browser/server deduplication.",
  },
  msclkid: {
    platform: "Microsoft Advertising (Bing)",
    primary: true,
    desc: "Microsoft Ads click ID. Used by UET and for offline conversion import.",
  },
  ttclid: {
    platform: "TikTok",
    primary: true,
    desc: "TikTok click ID. Used by the TikTok Pixel and Events API.",
  },
  twclid: {
    platform: "X (Twitter)",
    primary: true,
    desc: "X/Twitter Ads click ID.",
  },
  li_fat_id: {
    platform: "LinkedIn",
    primary: true,
    desc: "LinkedIn Ads first-party click ID (Insight Tag / conversions API).",
  },
  epik: {
    platform: "Pinterest",
    primary: true,
    desc: "Pinterest click ID. Used by the Pinterest tag and Conversions API.",
  },
  sccid: {
    platform: "Snapchat",
    primary: true,
    desc: "Snapchat click ID (also seen as ScCid).",
  },
  ScCid: {
    platform: "Snapchat",
    primary: true,
    desc: "Snapchat click ID.",
  },
  yclid: {
    platform: "Yandex",
    primary: true,
    desc: "Yandex Direct click ID.",
  },
  tblci: {
    platform: "Taboola",
    primary: true,
    desc: "Taboola click ID.",
  },
  obclid: {
    platform: "Outbrain",
    primary: true,
    desc: "Outbrain click ID.",
  },
  _gl: {
    platform: "Google (cross-domain linker)",
    primary: false,
    desc: "Google Analytics cross-domain linker parameter. Carries the client_id/session across domains — losing it splits one journey into two users.",
  },
};

export const UTM_PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "utm_id"];

// Cheap PII sniffers for values sitting in the query string.
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_RE = /^\+?[0-9][0-9\s().-]{6,}$/;
