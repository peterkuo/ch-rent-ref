# ch-rent-ref 專案交接

## 專案定位與地區標記
- **產品名稱**：CH Rent Reference Rate & LIK Calculator（中文：瑞士租屋參考利率與 LIK 通膨試算）
- **Slug / Repo**：`ch-rent-ref` / `peterkuo/ch-rent-ref`
- **正式網址**：https://peterkuo.github.io/ch-rent-ref/（Public，`main` `/` 根目錄部署）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，`data-region="CH"`（Switzerland — Bundesamt für Wohnungswesen / BWO）。
- **語系政策**：內建 4 語 UI（`de-CH` 預設、`fr-CH`、`en`、`zh-TW`）；`tools/directory-names.json` 完整保留全 18 語系名稱。
- **目前版本**：`v003`（`calculator-kit v1.2` / `v1.1.0-shell` 鎖定外殼，R0 狀態 `R0-VERIFIED`）。
- **測試範圍**：見 [test-profile.json](../tools/test-profile.json)（`status: confirmed`，`checkedVersion: v003`）與 [LAW-SPEC.md](./LAW-SPEC.md)。

## 檔案分工與單一真相引擎
- `tools/calculator-kit/descriptor.json` → `calc-descriptor.js` + `calc-kit.js` → `calc.js`（由 `compile-calc.mjs` 自動生成）：精確 BigInt Rappen 與 basis points `HALF_UP` 運算，100% 對齊 OR Art. 269a / VMWG Art. 13 & Art. 16（2026 BWO `1.25%`、`-2.91% / +3.00%` 每 0.25pp 階、兩階 `-5.66%`、`40%` LIK 通膨轉嫁），移除舊版浮點數誤差與預設 `+1.00%` 一般成本抵銷。
- `calc-shell.js` / `style.css` / `site.js` / `download.js` / `sw.js`：`v1.1.0-shell` 鎖定外殼（`tools/calculator-kit/shell.lock.json` 雜湊驗真）。
- `tools/oracles/compact.json` → `tools/oracles/index.json` & `tools/r230-probes.json`：34 筆獨立手算 Oracle 與 R230 邊界探針。
- `offline.html`：由 `tools/offline.mjs` / `upgrade-fleet.mjs` 建置，SHA-256 CSP 零 CDN 單檔離線版。

## 驗證指令
```sh
node C:\projects\webApp\webapp-kit\tools\run-all-gates.mjs ch-rent-ref --out-dir <scratchDir>
node --test tools/verify.mjs
```

## 2027-01-01 (v003) T3-LOW #15 修復紀錄
- 升級至 `calculator-kit v1.2`（`v1.1.0-shell`），以 BigInt Rappen & bps `HALF_UP` 全面修復 `LAW-SPEC.md` 第 5 節浮點數四捨五入差異（Case 1 `CHF 1,941.80`、Case 2 `CHF 1,886.80`、Case 5 `CHF 1,961.80`）並移除隱藏 `+1.00%` 預設一般成本抵銷。
- 擴充至 4 語介面（`de-CH` / `fr-CH` / `en` / `zh-TW`），完整保留 18 語系 `tools/directory-names.json`。
- 建立 34 筆獨立手算 Oracle，通過 8/8 硬閘門與獨立唯讀評審團 2.2 驗收。
