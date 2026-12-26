# CH Rent Reference Rate

Offline-first Swiss tenancy reference rate (*Referenzzinssatz*) calculator for rent reduction claims and permitted increases under Swiss law (Switzerland / `CH`).

- **Live site (pending GH publisher):** https://peterkuo.github.io/ch-rent-ref/
- **Directory:** https://peterkuo.github.io/webApps/
- **Source:** https://github.com/peterkuo/ch-rent-ref

## What it does

- Calculates rent adjustments under Swiss VMWG Art. 12a, 13, and 16:
  - **Referenzzinssatz (VMWG Art. 13):** `−2.91%` per `−0.25%` step (`-U / (100 + U)` cumulative formula, e.g., `−5.66%` for two steps) or `+3.00%` per `+0.25%` step below `5%` (`2.5%` in `5–6%`, `2.0%` above `6%`).
  - **CPI / LIK Inflation (VMWG Art. 16):** Up to **40%** of cumulative CPI change since the last rent reset.
  - **General Cost Pass-Through (VMWG Art. 12):** Annual flat-rate or proven cost increase (`0%`, `0.5%/yr` standard, or `1.0%/yr`) multiplied by years since last adjustment.
  - **Additive Combination:** Combines all three factors additively per Swiss court and Mieterverband practice.
- Defaults to the **2025–2026 official BWO reference rate (`1.25%`)** with instant rate-ladder comparison (`1.00%`–`2.25%`) and one-tap summary copy.
- Supports **German (`de`)** and **English (`en`)** UI (unsupported primary browser languages fall back to `en`).

## Privacy & Offline

- Runs 100% locally in your browser with zero external CDNs and no uploads.
- Preferences and last inputs stay in `localStorage`.
- Download `offline.html` via Help (`?`) or `Ctrl+S` / `⌘S` for a self-contained single-file copy.
- Online visits to the public GitHub Pages site send one privacy-preserving page view to GoatCounter (`taione.goatcounter.com`) without URL query parameters or user inputs.

## Disclaimer

For local estimation and informational purposes only — not formal legal, tax, or financial advice.

## Development

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
