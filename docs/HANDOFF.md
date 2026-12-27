# ch-rent-ref 專案交接

## 專案定位與地區標記
- **產品名稱**：CH Rent Reference Rate（中文：瑞士租屋參考利率降／漲租試算）
- **Slug / 預期 Repo**：`ch-rent-ref` / `peterkuo/ch-rent-ref`
- **預期正式網址**：`https://peterkuo.github.io/ch-rent-ref/`（Public，`main` `/` 根目錄部署）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`CH`**（Switzerland，公開清單標記 `data-region="CH"`）。
- **語系政策**：產品內文 UI 支援 `de` + `en`（首選不支援時自動回退 `en`）；`tools/directory-names.json` 已填齊全部 18 語系簡短在地名稱並註明瑞士（CH）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調純文字顯示 `v001 · Beta by TaiOne`）。

## 檔案分工、版本與單檔離線版
- `calc.js`：純瑞士租屋參考利率試算核心（VMWG Art. 12a/13/16、BWO 2025–2026 `1.25%` 基準、階梯利率矩陣與邊界正規化）。
- `app.js` / `index.html` / `style.css` / `locales.js`：主介面與 `de`/`en` 雙語邏輯、SVG 比例條圖、`#moreApps` 放「？」彈窗底部、`#share` 放「？」彈窗頂端（R053）。
- `site.js` / `download.js` / `versions.js` / `sw.js` / `manifest.webmanifest`：離線 PWA、手動更新、歷史版本按需載入與 GoatCounter 隔離計數（`/ch-rent-ref/`）。
- `offline.html`：由 `node tools/prepare-preview.mjs` 建置，零 CDN 單檔離線包，僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單外部連結，含完整 MIT License。

## 本機預覽、測試與共用規範檢查指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs ch-rent-ref --strict
node C:\projects\webApp\webapp-kit\tools\concurrency-gate.mjs acquire-slot "ch-rent-ref-dev" "stability-smoke" --max 3 --ttl 300
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs ch-rent-ref
node C:\projects\webApp\webapp-kit\tools\concurrency-gate.mjs release-slot <slotToken>
```

## GitHub 建倉、Pages 與公開目錄狀態
- **目前狀態**：**已完成本機獨立 Git 初始化（`main`）與乾淨提交，待「GH 發布員」統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（依多 App 批次產線解耦規範，本對話不執行 `gh repo create` 或 `git push`）。
- **Local 測試清單**：已透過 `node C:\projects\webApp\webapp-kit\tools\catalog.mjs --add ch-rent-ref "CH Rent Reference Rate"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `180/192/512` 客製瑞士屋頂＋利率階梯圖示）
- `node tools/prepare-preview.mjs`：PASS（確認 `v001` 並產出 `offline.html`）
- `node --test tools/verify.mjs`：PASS（全部單元與靜態白名單測試通過）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs ch-rent-ref --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs ch-rent-ref`：PASS（5/5 gates，含 `de` 語系、損毀 `localStorage`、桌面與手機雙向無溢位、離線互動與連點測試）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據：瑞士聯邦住宅局（BWO）2025–2026 年官方參考利率 `1.25%`（2025 年 9 月起調降至 1.25%，2026 年各季維持）、VMWG Art. 13（5% 以下每 0.25% 漲 `+3.00%` / 降 `-2.91%`，複階採 `-U/(100+U)` 反算，如兩階為 `-5.66%`）、Art. 16（最高 `40%` LIK/CPI 物價轉嫁）、Art. 12（一般成本上漲，常見 `0%`～`0.5%/yr`），三項採聯邦法院與 Mieterverband 標準加總（additive）結合。

## 已知限制與下一步
- 各州調解機構對一般成本上漲（`Allgemeine Kostensteigerung`）實務認可幅度略異（蘇黎世等常見 0.5%/年，部分案件需實證單據）。
- 下一步：由「GH 發布員」接手建立 `peterkuo/ch-rent-ref` 公開倉、推送 `main`、啟用 Pages 並投遞 `directory_queue`（附 `data-region="CH"` 與 `Beta` 標籤）。
- 待未來轉正（移除 `Beta` 標記）前，可補齊全 18 語系 UI（含法語 `fr`、義大利語 `it` 等瑞士官方語言與外籍住戶母語）並通過 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T22:29:47.344Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ch-rent-ref（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ch-rent-ref/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ch-rent-ref --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
