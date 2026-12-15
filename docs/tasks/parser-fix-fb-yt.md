# 任務：修 FB、YouTube 解析器（老周 2026-12-15 在使用者 Chrome 實測）

v0.4.0（0906718）實測結果：
- Threads：OK，首頁抓到 5 筆，寄件者、主旨、時間都有。
- Facebook：**抓到 0 筆**。現在的動態沒有 `role="feed"`、沒有 `aria-posinset`、沒有 `data-pagelet^="FeedUnit"`。
- YouTube：**抓到 0 筆**。首頁改版成 `yt-lockup-view-model`，沒有 `#video-title`、`ytd-channel-name`、`#metadata-line`。
- Instagram：使用者瀏覽器停在「以 chase5ws 繼續」登入頁，無法測。
- 巴哈：未測。

## Facebook 現在的結構（實測）
- 每篇貼文裡有 `[data-ad-rendering-role]`，值有：`profile_name`、`story_message`、`meta`、`title`、`description`、`like_button`、`comment_button`、`share_button`。
- 找貼文：從每個 `[data-ad-rendering-role="profile_name"]` 往上找，第一個同時含 `[data-ad-rendering-role="like_button"]`（或 comment_button）的祖先＝一篇貼文。
- 寄件者＝`profile_name` 的文字；內文＝`story_message`（沒有就用 `title` + `description`）。
- `meta` 裡的時間文字被 FB 打亂（混字），不要用；time 留空即可。
- 永久連結常拿不到：時間連結 href 是 `/?__cft__...`（滑過才換成真網址）。可用的連結：`/photo/?fbid=...`、`/groups/<id>/posts/...`、`/permalink`、`/posts/`、`/reel/`、`/videos/`。都沒有就 href 留空（讀取窗格不顯示「在原網頁開啟」），key 用 `寄件者 + 內文前 40 字`。
- 保留舊的 `[role="article"][aria-posinset]` 路徑當備援。

## YouTube 首頁現在的結構（實測）
- 每部影片：`yt-lockup-view-model`（在 `ytd-rich-item-renderer` 裡）。
- 影片網址：裡面的 `a[href*="/watch?v="]`。
- 標題：`yt-lockup-metadata-view-model h3`，有 `title` 屬性，也可用文字。
- 頻道與時間：`yt-content-metadata-view-model` 底下的 metadata row，葉節點 span 依序例如「頻道名」「5.9萬…」「1 天前」→ 第一個當寄件者，最後一個當時間，中間放預覽。
- 縮圖：`yt-thumbnail-view-model img`。
- 舊的 `ytd-video-renderer`（搜尋頁）路徑保留。

## 要求
- 更新 `src/parsers/facebook.js`、`src/parsers/youtube.js`，fixture 加新結構的假資料（不可放真人名或真實內容），測試要涵蓋新結構，舊測試保留。
- `npm test` 過就合 main 並 push；manifest 改 0.4.1。
