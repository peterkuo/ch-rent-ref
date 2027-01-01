# CH Rent Reference Rate (`ch-rent-ref`)

Offline-first Swiss tenancy reference interest rate (*Referenzzinssatz*) & 40% LIK CPI inflation calculator under Swiss law (Switzerland / `CH`, OR Art. 269a / VMWG Art. 13 & Art. 16).

- **Live site:** https://peterkuo.github.io/ch-rent-ref/
- **Directory:** https://peterkuo.github.io/webApps/
- **Source:** https://github.com/peterkuo/ch-rent-ref

## What it does

- Calculates monthly and annual net rent adjustments under **OR Art. 269a** and **VMWG Art. 13 & Art. 16** (2026 BWO official reference interest rate: **`1.25%`**):
  - **Reference Interest Rate (VMWG Art. 13):** `−2.91%` per `−0.25pp` decrease (`round2((1 / (1 + |steps| × 0.03) − 1) × 100)`, e.g., `−5.66%` for `−0.50pp`) and `+3.00%` per `+0.25pp` increase in the `0.25%–5.00%` statutory band.
  - **LIK / CPI Inflation Offset (VMWG Art. 16):** Statutory **40%** pass-through of cumulative Swiss CPI (LIK) change (`−10.00%` to `+20.00%`), combined additively.
  - **Exact Integer Arithmetic:** Powered by `calculator-kit v1.2` (`v1.1.0-shell`) with BigInt Rappen & basis-point `HALF_UP` rounding and 34 independent hand-calculated Oracles.
- Supports **Swiss German (`de-CH`, default)**, **Swiss French (`fr-CH`)**, **English (`en`)**, and **Traditional Chinese (`zh-TW`)**, with CSV export, clipboard summary + fallback, opt-in browser persistence, and A4 print layout.

## Privacy & Offline

- Runs 100% locally in your browser with zero external CDNs and no uploads.
- Browser storage is strictly opt-in; download `offline.html` for a self-contained SHA-256 CSP single-file copy.

## Disclaimer

For local estimation and informational purposes only — not formal legal, tax, or financial advice.
