# Cookie & Tracker Rejector (Firefox)

A Firefox WebExtension that:

- Automatically clicks "Reject all" / "Essential only" / equivalent buttons on cookie consent banners (multi-language pattern matching plus known CMP selectors such as OneTrust, Cookiebot, Quantcast and CookieConsent).
- Hides common consent-banner containers as a CSS fallback.
- Blocks common third-party trackers (DoubleClick, Facebook Connect, Hotjar, Mixpanel, Segment, etc.) via `declarativeNetRequest`.
- Clears all cookies on install, on browser startup, and once per hour (configurable).

## Install (temporary, for development)

1. Open `about:debugging#/runtime/this-firefox` in Firefox.
2. Click **Load Temporary Add-on** and select `manifest.json` from this folder.

## Install (signed build)

Package the folder as a `.zip` and submit to [addons.mozilla.org](https://addons.mozilla.org/), or sign it with `web-ext sign`.

## Usage

Click the toolbar icon to:

- Toggle automatic banner rejection.
- Toggle hourly cookie clearing.
- Clear all cookies immediately.
- See how many banners were rejected in the current session.

## Files

- `manifest.json` — extension manifest (MV3, Gecko settings included).
- `content.js` / `content.css` — consent-banner detection and rejection.
- `background.js` — cookie clearing schedule.
- `rules.json` — tracker blocklist.
- `popup.html` / `popup.js` — toolbar popup UI.
