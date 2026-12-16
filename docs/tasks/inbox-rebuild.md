# 任務：各網站改成「真的收件匣」介面（v0.4.0）

使用者 2026-12-15 指定參考 https://github.com/letaidowaht/threads-themes：
它把 Threads 的頁面藏起來，把每篇貼文重新畫成 Outlook 郵件清單，點了在右邊讀取窗格看。
使用者要求：FB、IG、Threads、YouTube、巴哈「都長這樣」。

注意：參考專案沒有授權條款，**不能複製它的程式碼**，只借概念，自己寫。

## 現況（main）
- `src/shell.js` 建 Outlook 外框（頂列、圖示列、資料夾窗格），`src/frame.css` 外框樣式。
- `src/sites/104-clinic.js` 已經是「讀頁面 → 重畫成郵件清單」的做法，可參考它的結構。
- `src/sites/social.js` 目前只把原網頁塞進外框（位移 fixed 元素、強制淺色）。

## 要做的事

### 1. 共用收件匣畫面 `src/inbox-ui.js` + `src/inbox.css`
- 在外框右側畫兩欄：中間「郵件清單」、右邊「讀取窗格」，樣式照新版 Outlook（淺色，跟 104 一致）。
- 清單每列：寄件者（作者名稱）、主旨（貼文第一行或影片標題，截斷）、預覽（後面的文字）、時間（網站顯示的時間字串）、有圖就顯示迴紋針圖示。點一下＝選取並在讀取窗格顯示。
- 讀取窗格：主旨、寄件者、時間、全文、圖片（灰階淡化，滑過才清楚）、一顆「在原網頁開啟」按鈕（同分頁導到貼文網址）。
- 清單捲到底：把原網頁捲到底，觸發網站自己載入更多，新項目接在下面、清單不跳。
- 用 key（貼文網址）做增量更新，不要整個重寫；所有網站文字一律用 `textContent`，不用 innerHTML。
- 介面標題列顯示「收件匣」，資料夾窗格沿用現在每站的資料夾。

### 2. 各站解析器 `src/parsers/<site>.js`，回傳 `[{key, href, from, subject, preview, body, time, images[]}]`
用結構特徵，不要依賴會變的亂碼 class：
- Threads：`[data-pressable-container]`，貼文網址 `/@user/post/ID`，排除右側欄。
- YouTube：首頁 `ytd-rich-item-renderer`、搜尋/訂閱 `ytd-video-renderer`／`ytd-grid-video-renderer`；標題 `#video-title`，頻道 `ytd-channel-name a`，時間 `#metadata-line span`，網址 `/watch?v=`。Shorts 列可略過。
- Facebook：動態 `[role="article"]`（有 `aria-posinset` 的）或 `[data-pagelet^="FeedUnit"]`；作者 `h2 a, h3 a, strong a`；內文 `[data-ad-preview="message"]` 或 `div[dir="auto"]`；網址找含 `/posts/`、`/permalink/`、`story_fbid`、`/reel/`、`/videos/` 的連結。
- Instagram：首頁 `article`；作者 `header a[href^="/"]`；網址 `a[href*="/p/"]` 或 `/reel/`。
- 巴哈：哈啦區列表 `.b-list__row`（標題 `.b-list__main__title`，作者 `.b-list__count__user`），其他頁面可先不解析。

### 3. 什麼時候用收件匣、什麼時候用外框
- 解析器在目前頁面找到 ≥1 筆：隱藏原網頁（用 `opacity:0` 或疊在下面，**不要 display:none**，否則網站不會載入更多），顯示收件匣。
- 找不到（例如 YouTube 看影片頁、設定頁、FB 個人頁）：退回現在的做法，原網頁放進外框裡。
- 換頁（SPA 網址改變）要重新判斷。

### 4. 防閃爍與老闆鍵
- 加一個 `document_start` 的 boot：從 `localStorage` 讀上次開關狀態，先在 html 加 class 把原網頁藏起來，等收件匣畫出來或判定退回外框再顯示，避免先看到原網頁。
- 老闆鍵 `Esc`：切換一個「乾淨收件匣」畫面（清單換成幾封假的工作郵件，例如「Q4 預算檢討」「週會記錄」），再按一次回來。輸入框裡按 Esc 不觸發。

### 5. 其他
- 圖片模糊（灰階淡化）保留，popup 加一個開關「圖片淡化」。
- `npm test` 要過；測試裡加解析器的單元測試（用 test/fixtures 下的小段 HTML，**fixture 不可放真人姓名或真實貼文**，用假資料）。
- README 更新功能說明；manifest version 0.4.0；`docs/CHANGELOG.md` 有的話加一行。

## 不要做
- 不送出任何網路請求、不存貼文內容、不自動按讚／留言／點擊網站按鈕（只允許導頁與捲動）。
- 不改 104 的行為。

## 完成後
- 可以合併 main 並 push（私人 repo）。
- 老周會在使用者的 Chrome 實測各站。
