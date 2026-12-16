# 任務：FB／IG／Threads／YouTube／巴哈 套上完整 Outlook 框架

使用者 2026-12-15 測試回報：
1. FB 沒套成功：上方藍色列、Outlook 字樣都沒出現，還是深色模式。
2. YouTube（以及其他社群站）要「全部都像 Outlook」：像 104 一樣有 Outlook 的外框（藍色頂列、左側圖示列、資料夾窗格），網站內容放進右邊閱讀窗格這個小框裡。

## 現況（main d0a6fe6）
- `src/shell.js` 的 `buildShell()` 會做 `#ols-header`、`#ols-rail`、`#ols-folders`；`register({frame:false})` 時不建。
- 外框樣式在 `src/style.css` 第 1–20 行左右（`--ols-header-h:48px`、`--ols-rail-w:48px`、`--ols-folders-w:220px`、body padding），後面是 104 專用規則。這支 CSS 只在 104 載入。
- `src/sites/social.js` 目前 `frame:false`，只把網站自己的頂列染藍（`.ols-topbar`）。

## FB 失敗原因（老周 2026-12-15 在 Chrome 實測）
- FB 頂列不是單一 fixed 祖先：是多個 `position:fixed` 的 div（例：`[0,0,967,56]` 全寬、`[0,0,112,56]` 左、`[763,0,204,56]` 右）。`elementsFromPoint(w/2,8)` 打到的元素往上找不到 fixed 祖先，所以 `.ols-topbar` 沒標到。
- html 有 class `__fb-dark-mode`，整頁深色。

## 要做的事
1. 把 `src/style.css` 拆成 `src/frame.css`（外框共用：變數、#ols-header/#ols-rail/#ols-folders、body padding）和 `src/104.css`（104 專用）。manifest 104 載入兩支，社群站載入 `frame.css` + `social.css`。
2. `social.js` 改 `register({frame:true, refresh})`，並用 `setFolders` 放每站的資料夾（點了就導到網站的頁面，active 依目前網址）：
   - YouTube：收件匣=`/`、訂閱內容=`/feed/subscriptions`、已讀=`/feed/history`、稍後閱讀=`/playlist?list=WL`
   - Facebook：收件匣=`/`、聯絡人=`/friends`、群組=`/groups/feed/`、已標幟=`/saved/`
   - Instagram：收件匣=`/`、探索=`/explore/`、訊息=`/direct/inbox/`
   - Threads：收件匣=`/`、搜尋=`/search`、活動=`/activity`
   - 巴哈：收件匣=`https://www.gamer.com.tw/`、哈啦區=`https://forum.gamer.com.tw/`
3. 把網站內容塞進閱讀窗格：body 已有 padding-top 48、padding-left 268。網站自己的 `position:fixed` / `sticky` 元素（頂列、側欄、浮動按鈕）不會跟著 padding 移，要在 `refresh()` 裡（已節流）掃描 fixed 元素：top < 48 的加上 48px；left < 268 的往右移 268px；原本貼到右邊（right≈0）且左邊 < 268 的寬度減 268。原始 inline 值存在 WeakMap，關掉外觀（`isOn()` false 或 `ols-on` 被拿掉）時還原。排除 `#ols-*` 自己的元素。body/html 加 `overflow-x:hidden`，避免 100vw 元素出現橫向捲軸。
4. 網站自己的頂列不要再染藍，改成 Outlook 指令列樣式（白底 #fff、下框線 #e1dfdd、文字 #242424），logo 仍換成「Outlook」字樣（改成藍字）。頂列偵測改成：掃所有 fixed 元素，取 top≤2、高 30–90、寬 > 視窗 60% 的那個（FB 也能抓到）。
5. 強制淺色：FB 移除 html 的 `__fb-dark-mode`（用 MutationObserver 盯 html class，網站加回來就再移）；YouTube 移除 html 的 `dark` 屬性；其他站 `html{color-scheme:light}`。關掉外觀時還原。
6. 圖片／影片灰階保留。
7. `npm test` 要過；`test/extension.test.mjs` 的檢查（選擇器都要 `html.ols-on` 開頭、manifest match 格式）照舊，CSS 檔名改了就更新測試裡的路徑（照規定回報 TEST_CHANGE）。README 的開發結構段落同步更新。manifest version 改 0.3.0。

## 不要做
- 不讀取、不送出任何網站資料，不自動點擊。
- 不改 104 的外觀行為（拆檔後 104 要跟現在一模一樣）。

## 完成後
- commit 結尾加 `Co-Authored-By` 照 repo 慣例；可以合併到 main 並 push（私人 repo，非自動部署）。
- 老周會在使用者的 Chrome 實測 FB、YouTube。
