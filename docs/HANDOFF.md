# vn-tet-bonus 專案交接

## 專案定位與地區標記
- **產品名稱**：VN 13th Month & Tet Bonus（中文：越南 13 薪與年終獎金稅負 / 越文：Thuế Thưởng Tết & Tháng 13）
- **Slug / Repo**：`vn-tet-bonus` / `peterkuo/vn-tet-bonus`（待 GH 發布員統一建倉）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`VN`**（公開清單 `webApps` 標記 `data-region="VN"`）。
- **語系政策**：產品內文 UI 支援 `vi` + `en`（其餘首選語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並標註適用越南（VN）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字顯示 `v001 · Beta by TaiOne`）。

## 檔案分工、雙導流與離線單檔
- `calc.js`：越南 2026 5 級距（15.5M / 6.2M）與 2025 7 級距（11M / 4.4M）個人所得稅引擎、SHUI 上限與 13 薪／Thưởng Tết 免繳社保邏輯，以及「單月併計 vs 分 2–4 月發放 vs 年度結算（Quyết toán）」比較。
- `index.html` / `app.js` / `style.css` / `locales.js`：暖紙極簡 UI、純 SVG 對比條形圖、`tabular-nums` 等寬數字、雙導流（`#share` 於「？」頂端、`#moreApps` 與 `#feedback` 於「？」底部）。
- `offline.html`：由 `node tools/prepare-preview.mjs` 產出之零 CDN 單檔離線版，僅保留 `#moreApps` 與 `#feedback` 白名單連結及完整 MIT License。

## 本機預覽、測試與品質閘門
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs vn-tet-bonus --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs vn-tet-bonus
```

## GitHub 儲存庫、Pages 與發布狀態
- **本機 Git**：已於獨立目錄初始化 `main` 分支並完成乾淨 `v001 · Beta` 提交（`git status --porcelain` 為空）。
- **待辦交接**：**待 GH 發布員統一建倉（`peterkuo/vn-tet-bonus`）、推送 `origin/main`、啟用 GitHub Pages（`https://peterkuo.github.io/vn-tet-bonus/`）與投遞 `directory-queue`（附 `data-region="VN"` 與 `Beta` 標記）**。
- **Local 測試清單**：已透過 `catalog.mjs --add vn-tet-bonus "VN 13th Month & Tet Bonus"` 登記。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產生 `icons/app-180.png`、`app-192.png`、`app-512.png`）
- `node tools/prepare-preview.mjs`：PASS（確認 `v001`，產出零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` SHUI 上限／13 薪免社保／單月併計 vs 分月 vs 年度 Quyết toán 退稅與 2025/2026 對照、`[vi, en]` 語系回退、18 語系 `directory-names.json`、雙導流白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs vn-tet-bonus --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs vn-tet-bonus`：PASS（5/5 gates）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、`vi`/`en` 切換、`file://offline.html`、倍率/分月/Reset+Undo/`?` 彈窗 2025 稅制切換、`#share` 與 `#moreApps`）：ALL PASS（0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁皆明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 法規依據：Law 109/2025/QH15（2026 年 5 級距累進稅率 5%–35%）、Resolution 110/2025/UBTVQH15（本人 15.5M / 扶養人 6.2M）、Decree 161/2026/ND-CP（2026/7/1 起 BHXH/BHYT 上限 50.6M = 20 × 2.53M）、Decree 293/2025/ND-CP（2026/1/1 起 Region I BHTN 上限 106.2M = 20 × 5.31M），並內建 2025 舊制（11M / 4.4M、7 級距、46.8M / 99.2M 上限）切換供跨年對照。

## 已知限制與下一步
- BHTN 保險上限以越南 Region I（河內、胡志明市核心區）為預設目安；實際跨年發放（12 月與 1 月）屬不同稅務年度現金制（Cash-basis），年度最終退補稅仍以公司或個人 Quyết toán thuế 申報為準。
- 待 GH 發布員完成遠端建倉與 Pages 啟用；日後轉正（移除 `Beta`）前須補齊 5 角色黑盒假人驗貨（Persona QA）與全 18 語系 UI 擴充。

- 2026-12-27 (v001): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## 2026-12-28 · v001 Beta · VN 首發前修繕（待獨立複驗與 GH 發布員）

- 修正 salary 滑桿截斷與鍵盤步進。輸入 150、151、500，左右鍵一次應只移動 1 並回原值。 倍數一次帶入獎金，薪資微調保留獎金。
- 語言選單移至說明，修正手機安全區、欄寬與桌機配置。年度資料見 calc.js 的 LAW_META，依 UTC+7 判斷複查日期，到期顯示黃條並保留試算。
- verify 與 regression 共 21 項通過，嚴格 lint 0 錯誤 0 警告，smoke 8/8。Edge 桌機 1280×800、手機 390×844 模擬與操作截圖評審 2.1 得 93/100，零 P0／P1。R203 見下。
- R105、R110、R099、R053、R203 通過。輸入月薪點倍率即算，超限阻擋複製。P2 手機越文貨幣符號換行。
- 保留原始 docs/REVIEW.md 作為早期設計紀錄。維持雙語 Beta、公開名稱 18 語，僅本機交付，待同一提交獨立通過後由 GH 發布員處理。

## 2027-01-01 · v002 Beta · A 軌 `calculator-kit` 同位取代完成

- **單一引擎換代**：依 `docs/LAW-SPEC.md`（R0-VERIFIED）撰寫 `tools/calculator-kit/descriptor.json`（含 `vn-2025` / `vn-2026` 雙半開區間 `ruleSets`）與獨立 `tools/oracles/index.json`（9 筆官方／手算／回歸 Oracle 與 `r230Probes`），編譯產出 `calc-kit.js`、`calc-descriptor.js` 與單倉自含 `tools/calculator-kit/*`、`tools/batch-profile.json`、`tools/batch-probes.mjs`。`calc.js` 改為零重複公式的薄適配器，保留完整匯出 API（`LAW_META`、`needsLawReview`、`sliderBounds`、`TAX_RULES`、`normalizeConfig`、`computeMonthlyShui`、`progressivePit`、`analyzeBonusTax`）並保留 `reviewDue: '2026-12-31'` 不順延。
- **Parity Matrix（零功能閹割）**：薪資／獎金步進與動態錨定滑桿（150/151/500 左右鍵步進 1 往返）、`1×/1.5×/2×/3×` 倍數一次填入、扶養人 `0–4`（引擎 `0–10`）、分 2–4 月、2025/2026 稅制切換、13 薪免繳 SHUI、雙語 `vi`/`en`、雙導流（`#share` 頂端／`#moreApps` 底部）、`vn-tet-bonus.state.v1` 與 `vn-tet-bonus.language` 儲存鍵全數 `preserved`；順手修復兩項 UI 細節（手機越文 `#refundDiffValue` `₫` 單行不換行、`#undoBtn` 補齊 `44×44px` 最小熱區）。
- **三方對拍與修復（`corrected`）**：2,500 組（舊引擎 × `calculator-kit` × 獨立 BigInt 有理數 Oracle，含 12,500 次不變量驗證）達成 **0 退步、0 未決差異、0 bothWrong**，並修正舊版 JS 浮點數在極端 1 VND 邊界與分期／年終 `.5` 進位的 **48 筆 1-VND 誤差**（`ALL_48_MAX_DIFF = 1`）。已通過變形測試、突變測試與 `v1 → v2 → 編輯 → 回退 v1 → 再編輯 → 重升 v2` 雙向無損回退演練（含毀損 `v2` 保護）。
- **版號與離線同步**：`version.js` 進版為 `v002`（`origin/main` 為 `v001`），`sw.js` 與 `index.html` 納入 `calc-kit.js` / `calc-descriptor.js`，重建零 CDN `offline.html`。
- **驗收全綠**：`tools/verify.mjs` 22/22、`tools/regression.test.mjs` 2/2、`verify-calc-app.mjs vn-tet-bonus --require-law-spec --smoke` PASS（9 Oracles / 7 R230 checks）、`stability-lint --strict` 0 error / 0 warn、`stability-smoke` 8/8、CDP 實機桌機 `1280×800`（單屏 `scrollH: 800`）與手機 `390×844`（越文／英文零溢位、零 `<44px` 按鈕、`file://offline.html` 正常）與 R203 最短路徑自評 94/100（0 P0/P1）。
- **發布狀態**：已完成 `git commit & push` 至 `origin/main` 並執行 `publish-app.mjs vn-tet-bonus --sync --queue` 投遞 `directory-queue`，鎖已釋放。
