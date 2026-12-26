# ch-rent-ref 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes ch-rent-ref`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。
- 只有本產品負責窗口可依授權改本產品。跨案問題回報，不代改其他 App。
- 每次交付內容修改後先核對 `origin/main`，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs`，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。

## 本專案特有規範與地區分類（CH / (A) 類硬法規地區限定）

- **地區分類**：本專案屬於 `webapp-kit/languages.md` 定義之 **(A) 類硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）為 **`CH`**（Switzerland），公開清單 `webApps` 標記為 `data-region="CH"`。
- **介面語系策略（Beta 期）**：依產線規格與 `languages.md`，產品內文 UI 目前提供 **`de`（德文）與 `en`（英文）**，首選語系不支援時自動回退至 `en`；`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並註明瑞士（CH）。待轉正前依規範再評估補齊全 18 語系 UI（含 `fr` / `it`）。
- **目前版號狀態**：首版標記為 `v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。
- **雙導流按鈕配置**：
  - `#moreApps` 固定指向 `https://peterkuo.github.io/webApps/`（`target="_blank" rel="noopener noreferrer"`），僅置於「？」說明彈窗底部（`#feedback` 旁），絕不放主頁。
  - `#share` 置於「？」說明彈窗頂端（依 R053 純個人／家庭試算工具分流）。
- **法規與免責底線**：結果區與「？」說明頁須明示「僅供本機試算參考，非正式法律／稅務／財務意見」及 2025–2026 官方常數來源（BWO 基準利率 `1.25%`、VMWG Art. 13 每 `0.25%` 降 `-2.91%` / 漲 `+3.00%`、Art. 16 最高 `40%` 消費者物價指數 CPI/LIK 轉嫁、Art. 12 一般成本上漲）。
