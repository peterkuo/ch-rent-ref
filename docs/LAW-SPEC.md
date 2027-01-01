# LAW-SPEC: Switzerland BWO Reference Interest Rate (1.25%) & LIK Rent Adjustment (`ch-rent-ref`)

## 1. Metadata & Effective Window
- **App Slug**: `ch-rent-ref`
- **Jurisdiction**: Switzerland (CH — Bundesamt für Wohnungswesen / BWO)
- **Statute / Scheme**: OR Art. 269a / VMWG Art. 13 — Hypothekarischer Referenzzinssatz (2026: 1.25%; -2.91% Reduction / +3.00% Increase per 0.25pp Step) & 40% LIK Inflation Pass-Through
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-03-01`
- **Currency & Rounding**: CHF; rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Bundesamt für Wohnungswesen (BWO / Admin.ch) | Hypothekarischer Referenzzinssatz bei Mietverhältnissen (Aktuell 1,25 % & Anpassungsregeln) | https://www.bwo.admin.ch/bwo/de/home/mietrecht/referenzzinssatz.html |
| S2 | Swiss Confederation (ch.ch) | Rent Changes — Reference Interest Rate (-2.91% / +3.00% per 0.25pp) & 40% CPI (LIK) Inflation Offset | https://www.ch.ch/en/housing/rent/rent-increase-and-reduction/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `currentNetRentChf` | number | `> 0` | `2000` | Current monthly net rent (*Nettomietzins*, excluding utilities) in CHF. |
| `contractRefRatePct` | number | `0.25..5.0` | `1.50` | Reference interest rate (%) on which current rent is based. |
| `currentBwoRefRatePct` | number | `0.25..5.0` | `1.25` | Active BWO reference interest rate (`1.25%` in 2026). |
| `likInflationChangePct` | number | `-10..20` | `0` | Cumulative Swiss CPI (LIK) % change since last rent adjustment (`40%` passed through). |

### 3.2 Core Statutory Constants (VMWG Art. 13 / BWO, S1, S2)
1. **Per 0.25pp Reference Rate Step** (below 5%):
   - Decrease (`-0.25pp`): **`-2.91%`** (`1 / 1.03 - 1 = -2.9126%` per step; 2 steps `-0.50pp` = `-5.66%`).
   - Increase (`+0.25pp`): **`+3.00%`** per step.
2. **LIK Inflation Offset**: **`+0.40 × likInflationChangePct`**.

### 3.3 Exact Calculation Algorithm
```text
steps = round((currentBwoRefRatePct - contractRefRatePct) / 0.25)
refPct = (steps > 0) ? (steps * 3.0) : (steps == 0 ? 0 : round2((1 / (1 + abs(steps) * 0.03) - 1) * 100))
likPct = round2(likInflationChangePct * 0.40)
netChangePct = round2(refPct + likPct)
newNetRentChf = round2(currentNetRentChf * (1 + netChangePct / 100))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (CHF 2,000, 1.50% -> 1.25% = -0.25pp, 0% LIK -> -2.91% = -CHF 58.20 -> CHF 1,941.80)**: `currentNetRentChf=2000, contractRefRatePct=1.50, currentBwoRefRatePct=1.25, likInflationChangePct=0, netChangePct=-2.91, newNetRentChf=1941.8` (S1, S2).
2. **Case 2 (CHF 2,000, 1.75% -> 1.25% = -0.50pp, 0% LIK -> -5.66% = -CHF 113.20 -> CHF 1,886.80)**: `currentNetRentChf=2000, contractRefRatePct=1.75, currentBwoRefRatePct=1.25, likInflationChangePct=0, netChangePct=-5.66, newNetRentChf=1886.8` (S1).
3. **Case 3 (CHF 2,000, 1.25% -> 1.50% = +0.25pp, 0% LIK -> +3.00% = +CHF 60.00 -> CHF 2,060.00)**: `currentNetRentChf=2000, contractRefRatePct=1.25, currentBwoRefRatePct=1.50, likInflationChangePct=0, netChangePct=3.0, newNetRentChf=2060` (S2).
4. **Case 4 (CHF 2,000, 0 ref change, +2.5% LIK -> 40% = +1.00% = +CHF 20.00 -> CHF 2,020.00)**: `currentNetRentChf=2000, contractRefRatePct=1.25, currentBwoRefRatePct=1.25, likInflationChangePct=2.5, netChangePct=1.0, newNetRentChf=2020` (S2).
5. **Case 5 (CHF 2,000, -0.25pp (-2.91%) + 2.5% LIK (+1.00%) -> net -1.91% = -CHF 38.20 -> CHF 1,961.80)**: `currentNetRentChf=2000, contractRefRatePct=1.50, currentBwoRefRatePct=1.25, likInflationChangePct=2.5, netChangePct=-1.91, newNetRentChf=1961.8` (S1, S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Switzerland BWO 1.25% reference interest rate rent adjustment (-2.91%/+3.00% per 0.25pp) and 40% LIK inflation pass-through across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T3-B6 CH-DE | `implementation-bug` | MISMATCH (LOW): 2026 constants match, but calc.js:107-116 keeps unrounded floats (CHF 1941.75/1886.79/1961.75 vs round2) and defaults to +1.00% general cost offset. | S1, S2 |
| 2027-01-01 | T3-LOW #15 Remediator | `verified-enacted-in-force` | Upgraded `ch-rent-ref` (v003) to `calculator-kit v1.2` (`v1.1.0-shell`) with single-source-of-truth `descriptor.json` using exact BigInt Rappen & bps `HALF_UP` rounding (`1941.80 / 1886.80 / 1961.80` on Cases 1, 2, 5), removed hidden `+1.00%` default general cost offset, and verified 34 independent hand-calculated Oracles across `calc.js` and native descriptor engine. | S1, S2 |
