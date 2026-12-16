# OwOlook

把網頁換成像 Outlook 信箱的外觀。上班看起來就像在收信。

支援：

- **104 履歷診療室**（`resume-clinic.104.com.tw`）：完整 Outlook 版面，諮詢紀錄變收件匣，聊天變郵件對話
- **104 主站**（`www.104.com.tw`）：職缺搜尋結果（`/jobs/search/`）變收件匣（公司＝寄件者、職缺＝主旨、地區・經歷・學歷・薪資＝預覽），其他頁面套 Outlook 外框；不會自動應徵或儲存
- **Facebook、Instagram、Threads、YouTube、巴哈姆特、X、Reddit、蝦皮**：改成真的收件匣。把動態、貼文、影片、文章列表重畫成 Outlook 郵件清單（寄件者、主旨、預覽、時間、有圖顯示迴紋針），點一封在右側讀取窗格看全文和圖片，「在原網頁開啟」會同分頁前往原貼文。清單捲到底會自動讓網站載入更多。解析不到內容的頁面（例如 YouTube 影片頁、設定頁）退回 Outlook 外框，把原網頁放在裡面，並藏掉網站自己的選單、側欄和限時動態。列表頁解析暫時沒東西時先顯示「正在同步收件匣…」，8 秒仍沒有才退回外框
- v0.6.0：YouTube、Instagram 在讀取窗格點一下圖片就播放（同站嵌入播放器）；閱讀窗格捲到底再往下滑（累積約 120px）自動換下一封，頂端往上滑回上一封；Facebook 資料夾改成動態、社團、朋友、影片、已儲存；點目前所在的資料夾不會重新整理，要重新整理按資料夾右邊的 ↻；所有支援網站載入和換頁時先蓋住原網頁（最多 10 秒）；彈出視窗改成純文字連結（中文多巴哈、104、104 診療室、蝦皮），最右邊 Mail 開 Outlook 信箱
- 讀取窗格點圖片會放大，點一下或按 `Esc` 關閉；介面左上角改名 OwOlook
- v0.7.0：新增 **X（Twitter）** 和 **Reddit** 收件匣（貼文／推文變郵件；單一貼文頁退回 Outlook 外框）；左側資料夾窗格下方新增「偽裝畫面」按鈕：macOS 更新 1／3 小時、Windows 更新 1／3 小時，全螢幕假更新畫面，點一下或按 `Esc` 離開；修正「新增郵件」在社群網站沒反應、彈出視窗預設語言、package.json 版本不一致
- v0.8.0：讀信時右上角 ☆ 可收藏，左邊「收藏」資料夾和彈出視窗都看得到，關掉外觀後也能從彈出視窗點回原網頁；開啟按鈕改成「在新分頁開啟」；Facebook「社團」底下列出你的社團，點進去看該社團的文章；Instagram 寄件者改用作者名稱，主旨前加「貼文」或「Reel」；蝦皮首頁和搜尋結果也變成收件匣；讀取窗格圖片縮小一半，且不再淡化
- 圖片灰階淡化（滑鼠移上去才清楚），可在彈出視窗關掉
- 老闆鍵 `Esc`：切換成幾封假的工作郵件，再按一次回來（在輸入框裡不會觸發）
- 分頁標題和圖示換成「收件匣 - 郵件」

## 只改外觀

- 只用 CSS 和少量 DOM 標記換掉畫面，網站原本的按鈕和功能都照常運作
- 只在頁面上讀取已顯示的內容來重畫，不儲存貼文、不傳送任何內容，也不連到任何伺服器；不會自動按讚、留言或點網站按鈕，只做導頁和捲動
- 只要 `storage` 權限（記住開或關、圖片淡化）；網站的 localStorage 只多一個開關旗標，用來避免換頁時閃出原網頁

## 安裝

1. 下載這個 repo（Code → Download ZIP，解壓縮）
2. Chrome 打開 `chrome://extensions`
3. 右上角打開「開發人員模式」
4. 按「載入未封裝項目」，選這個資料夾

更新版本時，到 `chrome://extensions` 按擴充功能上的重新載入，再重新整理網頁。

## 開關

- 點工具列上的 Mail Skin 圖示，選「Outlook 外觀」或「關閉」
- 或按 `Alt+Shift+M` 一鍵開關（可在 `chrome://extensions/shortcuts` 改）

關掉時圖示會顯示 `off`，頁面馬上變回原樣。

## 104 對照表

| 104 履歷診療室 | Outlook |
| --- | --- |
| 進行中 | 收件匣 |
| 已結束 | 封存 |
| 回饋 | 已標幟 |
| 求職者 | 寄件者 |
| 健診主題 | 郵件主旨 |
| 聊天訊息 | 郵件對話 |

## 開發

```bash
npm test          # 檢查 manifest、語法、樣式範圍
npm run icons     # 重新產生圖示
```

結構：

- `src/shell.js`：共用外殼（`window.OfficeSkin`），負責開關、分頁標題、把橘紅色改成 Outlook 藍
- `src/frame.css`：共用 Outlook 外框（頂列、圖示列、資料夾窗格）
- `src/104.css`、`src/sites/104-clinic.js`：104 的完整 Outlook 版面
- `src/social.css`、`src/sites/social.js`：社群和影音網站的資料夾、收件匣／外框模式判斷、老闆鍵、浮動元素移位、強制淺色
- `src/boot.js`：`document_start` 先藏原網頁，避免閃爍
- `src/inbox-ui.js`、`src/inbox.css`：共用的郵件清單和讀取窗格
- `src/parsers/*.js`：各站解析器，回傳 `{key, href, from, subject, preview, body, time, images}`；測試用的假資料在 `test/fixtures`
- `src/parsers/job104.js`：104 職缺列表解析器
- `src/popup.*`：開關（toggle）、EN／中文切換、網站捷徑小視窗；`src/background.js`：快捷鍵和 `off` 標示

新增網站：在 `src/sites/social.js` 的 `SITES` 加網域，再到 `manifest.json` 的 `content_scripts` 加網址。所有樣式都要以 `html.ols-on` 開頭，關掉時才會完全還原。

## 作者

Chase Tseng

- GitHub：https://github.com/chase5ws
- 網站：https://chase5ws.com
- LinkedIn：https://www.linkedin.com/in/chase5ws/
- 專案問題與錯誤回報：support@chase5ws.com

## 版權與商標

- 程式碼全部自己撰寫，沒有使用任何第三方程式庫、字型檔或圖片；圖示由 `scripts/make-icons.mjs` 自行產生，信封圖示是簡單幾何圖形
- 不含 Microsoft、Apple、Meta、Google 等公司的標誌、圖示或圖片檔；偽裝畫面只用文字和進度條，沒有任何公司標誌
- 名稱用 OwOlook，不使用 Outlook、Windows、macOS 的商標當作產品名；文中出現的網站、系統名稱只是說明相容對象，屬於各自的所有者
- 只在使用者自己的瀏覽器上改變畫面，不複製、不儲存、不傳送網站內容

## 免責聲明

本專案與 Microsoft、Apple、104 人力銀行、Meta、Google、X Corp.、Reddit、蝦皮、巴哈姆特無關，也未經其授權或背書。Outlook、Windows 是 Microsoft 的商標，macOS 是 Apple 的商標，各網站名稱屬於其所有者，這裡只是描述風格。使用各網站時請自行遵守其服務條款。網站改版時畫面可能跑掉，歡迎發 issue 或 PR。

## License

MIT
