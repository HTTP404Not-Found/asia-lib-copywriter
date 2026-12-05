# 亞大圖書館活動文案小幫手

網站系統建置與規劃｜作業 2-B｜僅供課程練習使用，非官方服務

輸入活動場次與重點，AI 產生 IG 貼文、海報標語與 hashtag。

## 架構

```
index.html（GitHub Pages）
   ↓ fetch POST（不含金鑰）
Apps Script（Code.gs，金鑰在指令碼屬性）
   ↓
Gemini API（額度用完自動改問 OpenRouter）
```

## 檔案

| 檔案 | 說明 |
|---|---|
| `index.html` | 前端；`SCRIPT_URL` 空白時為試玩模式 |
| `Code.gs` | Apps Script 後端；系統提示詞、輸入檢查、速率限制 |
| `test_code_gs.js` | 後端邏輯的本機驗證腳本（非繳交物） |

## 資料來源

- 115-1 電子資源利用講習（9 場次明細）：https://library.asia.edu.tw/p/406-1004-15877,r45.php?Lang=zh-tw
- 電子資源利用講習及報名（歷年列表）：https://library.asia.edu.tw/p/403-1004-45.php?Lang=zh-tw

## 部署後端

1. Google 試算表 → 擴充功能 → Apps Script → 貼上 `Code.gs`
2. 專案設定 → 指令碼屬性 → 新增 `GEMINI_API_KEY`（選用 `OPENROUTER_API_KEY`）
3. 部署 → 新增部署作業 → 網頁應用程式；執行身分「我」、存取「所有人」
4. 複製 `/exec` 網址，貼到 `index.html` 的 `SCRIPT_URL`

改了 `Code.gs` 之後要「部署 → 管理部署作業 → 編輯 → 版本選新版本 → 部署」。
