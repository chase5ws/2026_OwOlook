# OwOlook

**一個讓上班更好玩的瀏覽器濾鏡。** 把常逛的網站換成像郵件收件匣的外觀，滑社群、看影片、逛購物網站，看起來都像在處理信件。

> OwOlook 只是一個「濾鏡」擴充功能：只換畫面的樣子，不是爬蟲，也不會改動網站的內容、帳號或資料。目的很單純，希望大家在工作中多一點樂趣。

## 它能做什麼

- **把網站變成收件匣**：動態、貼文、影片、文章、職缺、商品，會排成郵件清單（寄件者、主旨、預覽、時間），點一封在右邊讀全文和看圖片
- **圖片點一下放大**，再點一下或按 `Esc` 關閉
- **老闆鍵 `Esc`**：一鍵換成幾封假的工作郵件，再按一次回來
- **偽裝畫面**：左邊資料夾下方有「macOS 更新」和「Windows 更新」按鈕，點了變成全螢幕的假更新畫面，點一下畫面或按 `Esc` 離開
- **收藏**：讀信時按右上角的星號，收進「收藏」，彈出視窗也找得到
- **中英文介面**：在彈出視窗切換 EN／中文，整個介面跟著換
- 分頁標題和圖示換成「收件匣 - 郵件」

## 支援的網站

Facebook、Instagram、Threads、YouTube、X、Reddit、巴哈姆特、蝦皮、104 人力銀行、104 履歷診療室。

網站改版時畫面可能跑掉；遇到沒辦法轉成收件匣的頁面（例如登入、驗證頁），會直接顯示原本的網頁，不會擋住你。

## 它不會做什麼

- **不是爬蟲**：不會自己去抓、整理或蒐集網站的資料
- **不傳送任何資料**：沒有伺服器、沒有追蹤、沒有網路請求，程式裡完全沒有送出資料的程式碼
- **不替你操作**：不會自動按讚、留言、追蹤、私訊、應徵或購買，只會導頁和捲動
- **不改網站內容**：只用 CSS 和少量畫面標記換外觀；關掉擴充功能，網頁馬上變回原樣
- 只讀取**頁面上已經顯示出來**的文字和圖片，在你自己的瀏覽器裡重新排版，離開頁面就沒了

只需要 `storage` 權限，用來記住「開或關」、介面語言和你收藏的項目，全部只存在你自己的瀏覽器裡。

## 安裝

1. 下載這個 repo（Code → Download ZIP，解壓縮）
2. Chrome 打開 `chrome://extensions`
3. 右上角打開「開發人員模式」
4. 按「載入未封裝項目」，選這個資料夾

更新版本時，到 `chrome://extensions` 按重新載入，再重新整理網頁。

## 開關

- 點工具列上的 OwOlook 圖示，切換外觀開或關
- 或按 `Alt+Shift+M` 一鍵開關（可在 `chrome://extensions/shortcuts` 改）
- 頁面頂欄右邊的「⋯」→「顯示原網頁」也能關掉

## 作者

Chase Tseng

- GitHub：https://github.com/chase5ws
- 網站：https://chase5ws.com
- LinkedIn：https://www.linkedin.com/in/chase5ws/
- 問題與錯誤回報：support@chase5ws.com，或直接開 issue／PR

## 版權與商標

- 程式碼全部自己撰寫，沒有使用任何第三方程式庫、字型檔或圖片；圖示由 `scripts/make-icons.mjs` 自行產生，是簡單的幾何圖形
- 不含 Microsoft、Apple、Meta、Google 等公司的標誌、圖示或圖片檔；偽裝畫面只用文字和進度條
- 名稱用 OwOlook，不使用 Outlook、Windows、macOS 的商標當作產品名；文中出現的網站、系統名稱只是說明相容對象，屬於各自的所有者

## 免責聲明

本專案與 Microsoft、Apple、104 人力銀行、Meta、Google、X Corp.、Reddit、蝦皮、巴哈姆特無關，也未經其授權或背書。Outlook、Windows 是 Microsoft 的商標，macOS 是 Apple 的商標，各網站名稱屬於其所有者，這裡只是描述風格。使用各網站時請自行遵守其服務條款。本工具請在不影響工作的前提下當作娛樂使用。

## 開發

```bash
npm test          # 檢查 manifest、語法、樣式範圍、各站解析器
npm run icons     # 重新產生圖示
```

結構：

- `src/shell.js`：共用外殼（頂欄、Ribbon、資料夾窗格）、開關、分頁標題
- `src/frame.css`、`src/inbox.css`、`src/social.css`、`src/104.css`：樣式，所有規則都以 `html.ols-on` 開頭，關掉時才會完全還原
- `src/inbox-ui.js`：共用的郵件清單和讀取窗格
- `src/parsers/*.js`：各站解析器，回傳 `{key, href, from, subject, preview, body, time, images}`；測試用的假資料在 `test/fixtures`
- `src/sites/social.js`、`src/sites/104-clinic.js`：各站的資料夾、收件匣／原網頁模式判斷
- `src/disguise.js`：偽裝畫面；`src/i18n.js`：介面語言；`src/boot.js`：載入時先蓋住原網頁避免閃爍
- `src/popup.*`、`src/background.js`：彈出視窗、快捷鍵和 `off` 標示

新增網站：在 `src/sites/social.js` 加網域、資料夾和解析器，再到 `manifest.json` 的 `content_scripts` 加網址和檔案。

## License

MIT
