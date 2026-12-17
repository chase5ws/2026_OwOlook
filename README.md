# OwOlook · ver 79

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/brand/logo-dark.png"><img src="assets/brand/logo.png" width="128" alt="OwOlook logo"></picture></p>

Started: 2026-12

<p align="center">
  <img src="docs/screenshot-youtube.jpg" width="49%" alt="YouTube disguised as an Outlook inbox">
  <img src="docs/screenshot-bahamut.jpg" width="49%" alt="Bahamut forum disguised as an Outlook inbox">
</p>
<p align="center"><sub>左：YouTube　右：巴哈姆特論壇 · Left: YouTube · Right: Bahamut forum</sub></p>

## 快速安裝 Quick install

1. **下載 Download**：[Download ZIP](https://github.com/chase5ws/2026_OwOlook/archive/refs/heads/main.zip)
2. **解壓縮 Unzip**：解開 ZIP，資料夾留著別刪 / unzip it and keep the folder
3. **擴充功能網址 Extensions page**：Chrome 網址列輸入 `chrome://extensions`
4. **開發人員模式 Developer mode**：打開右上角的「開發人員模式」開關
5. **載入 Load**：按「載入未封裝項目 Load unpacked」，選有 `manifest.json` 的資料夾
6. **右上角顯示 Pin**：點右上角拼圖圖示，把 OwOlook 釘選到工具列
7. **完成 Done**：打開 YouTube 等網站重新整理，`Alt+Shift+M` 開關外觀

**English** | [繁體中文](#繁體中文)

**A just-for-fun browser filter that makes your favorite sites look like a mail inbox.** Scroll social media, watch videos, or browse a shop, and it all looks like you are working through email.

> OwOlook is only a visual filter. It is not a scraper or crawler, and it changes nothing about the sites, your accounts or your data. It exists so work can be a little more fun.

## What it does

- **Turns sites into an inbox**: feeds, posts, videos, articles, jobs and products become a mail list (sender, subject, preview, time). Click a message to read the full text and see the images in the reading pane
- **Click an image to enlarge it** inside the reading pane; click it again to shrink it back
- **Boss key `Esc`**: one press swaps in a few fake work emails, press again to come back
- **Cover screens**: the "Folders" group under the folder list looks like ordinary mail folders. Meeting notes = macOS update (1 hour), Project files = macOS update (3 hours), Reports = Windows update (1 hour), Clients = Windows update (3 hours). Click the screen or press `Esc` to leave
- **Comments**: Reddit comments appear right under the post in the reading pane and load a bit more as you scroll. On X and Threads, press "View comments" and the comments load in the same place while the rest of the screen stays put. Facebook comments are being fixed and do not load yet
- **Saved**: press the star while reading to keep an item in "Saved"; the popup lists them too
- **Muted video preview**: click a YouTube thumbnail to play it silently, then click the speaker to turn the sound on
- **English and Chinese UI**: switch in the popup and the whole interface follows
- The tab title and icon become "Inbox - Mail"

## Supported sites

Facebook, Instagram, Threads, YouTube, X, Reddit, Bahamut (gamer.com.tw), 104 (job board) and the 104 Resume Clinic.

Sites change often, so the layout may break at times. Pages that cannot be turned into an inbox (login and verification pages, a single product page, and so on) simply show the original page, so nothing gets in your way.

## What it does NOT do

- **It is not a scraper**: it never collects, stores or exports site data
- **It sends nothing**: no server, no tracking, nothing is uploaded. The only request it ever makes is a read-only GET to Reddit itself for the comments of a post you opened in the reading pane (the same data the Reddit page loads); nothing is posted or sent anywhere else
- **It does not act for you**: no auto-liking, commenting, following, messaging, applying or buying. It only navigates and scrolls
- **It does not change site content**: it only uses CSS and a few page markers to change the look. Turn the extension off and the page returns to normal at once
- It only reads text and images **already shown on the page** and lays them out again in your own browser. Leave the page and it is gone

The only permission is `storage`, used to remember on/off, the interface language and the items you saved. All of it stays in your own browser.

## Install

OwOlook is not on the Chrome Web Store, so you load it yourself as an unpacked extension. It works in Chrome and in Chromium browsers such as Edge, Brave and Arc.

1. Get the files, either way:
   - **ZIP**: on GitHub press **Code → Download ZIP**, then unzip it somewhere you will keep it (not in Downloads if you clean that folder)
   - **git**: `git clone https://github.com/chase5ws/2026_OwOlook.git`
2. Open `chrome://extensions` in the address bar (Edge: `edge://extensions`)
3. Turn on **Developer mode** (top right)
4. Click **Load unpacked** and choose the folder that contains `manifest.json` (if the ZIP unzipped into a folder inside a folder, pick the inner one)
5. OwOlook appears in the list. Click the puzzle icon in the toolbar and pin it so the button is always visible
6. Open a supported site (for example YouTube) and refresh the page. Press `Alt+Shift+M` or use the toolbar button to turn the look on or off

Keep the folder: Chrome loads the extension from it, so deleting or moving it removes the extension.

### Update

1. Replace the folder with the new download, or run `git pull` inside it
2. At `chrome://extensions`, click the reload arrow on OwOlook
3. Refresh the pages you have open

The version and commit are shown on the extension card, so you can check you are on the latest.

### If something goes wrong

- **"Manifest file is missing or unreadable"**: you chose the wrong folder; pick the one that directly contains `manifest.json`
- **Nothing changes on the page**: refresh the page after loading or reloading the extension
- **`Alt+Shift+M` does nothing**: another app may use that shortcut; change it at `chrome://extensions/shortcuts`
- **Chrome warns about developer-mode extensions on startup**: this is normal for unpacked extensions; close the warning

## Turning it on and off

- Click the OwOlook icon in the toolbar and switch the skin on or off
- Or press `Alt+Shift+M` (change it at `chrome://extensions/shortcuts`)
- Or use "⋯" → "Show original page" at the top right of a page

## Author

Chase Tseng

- Project: https://github.com/chase5ws/2026_OwOlook
- GitHub profile: https://github.com/chase5ws
- Website: https://chase5ws.com
- LinkedIn: https://www.linkedin.com/in/chase5ws/
- Questions and bug reports: support@chase5ws.com, or open an issue or PR

## Copyright and trademarks

- All code is original. No third-party libraries, font files or images are used. The icons are generated by `scripts/make-icons.mjs` and are simple geometric shapes
- No logos, icons or image files from Microsoft, Apple, Meta, Google or anyone else. The macOS cover screen uses an original apple-style drawing (near-white with a hint of yellow, bite on the right), not the real logo; the cover screens otherwise use only text and a progress bar
- The name is OwOlook. It does not use Outlook, Windows or macOS trademarks as a product name. Site and system names are used only to say what works with what, and belong to their owners

## Disclaimer

This project is not affiliated with, authorized or endorsed by Microsoft, Apple, 104 Corporation, Meta, Google, X Corp., Reddit or Bahamut. Outlook and Windows are trademarks of Microsoft, macOS is a trademark of Apple, and every site name belongs to its owner. They are mentioned only to describe a visual style. This project is free and non-commercial: it is not used to make money, and it is not used for scraping or collecting data. It is only a visual filter. Please follow each site's terms of service. Use this tool for fun, and only in ways that do not get in the way of your work.

## Development

```bash
npm test          # checks manifest, syntax, style scope and every site parser
npm run icons     # regenerate the icons
```

Layout:

- `src/shell.js`: shared shell (top bar, ribbon, folder pane), on/off, tab title
- `src/frame.css`, `src/inbox.css`, `src/social.css`, `src/104.css`: styles. Every rule starts with `html.ols-on`, so turning the skin off restores the page completely
- `src/inbox-ui.js`: the shared mail list and reading pane
- `src/parsers/*.js`: one parser per site, each returns `{key, href, from, subject, preview, body, time, images}`. Test fixtures live in `test/fixtures`
- `src/sites/social.js`, `src/sites/104-clinic.js`: per-site folders and inbox-or-original-page logic
- `src/disguise.js`: cover screens. `src/i18n.js`: interface language. `src/boot.js`: hides the original page while loading to avoid flashes
- `src/popup.*`, `src/background.js`: popup, shortcut and the `off` badge

To add a site: add its domain, folders and a parser in `src/sites/social.js`, then add its URL and files to `content_scripts` in `manifest.json`.

## Versioning

The version is `0.9.N`, where N is the number of GitHub commits, and the short commit hash is shown next to it (for example `0.9.58 · b9a6344`). The hash is the commit this build is based on, because a commit cannot contain its own hash. A git hook (`.githooks/pre-commit`, enabled with `npm run setup`) updates `manifest.json` and `package.json` on every commit, and the popup shows it at the bottom.

## License

MIT

---

# 繁體中文

[English](#owolook) | **繁體中文**

**一個讓上班更好玩的瀏覽器濾鏡。** 把常逛的網站換成像郵件收件匣的外觀，滑社群、看影片、逛購物網站，看起來都像在處理信件。

> OwOlook 只是一個「濾鏡」擴充功能：只換畫面的樣子，不是爬蟲，也不會改動網站的內容、帳號或資料。目的很單純，希望大家在工作中多一點樂趣。

## 它能做什麼

- **把網站變成收件匣**：動態、貼文、影片、文章、職缺、商品，會排成郵件清單（寄件者、主旨、預覽、時間），點一封在右邊讀全文和看圖片
- **圖片點一下放大**（在讀取窗格內展開，不會超出框），再點一下縮回
- **老闆鍵 `Esc`**：一鍵換成幾封假的工作郵件，再按一次回來
- **偽裝畫面**：左邊「資料夾」群組看起來是一般郵件資料夾，點了變成全螢幕的假更新畫面：會議紀錄＝macOS 更新 1 小時、專案文件＝macOS 更新 3 小時、報表＝Windows 更新 1 小時、客戶往來＝Windows 更新 3 小時。點一下畫面或按 `Esc` 離開
- **留言區**：Reddit 的留言會直接顯示在讀取窗格貼文下方，往下滑再多載入一段。X、Threads 按「查看留言」，留言會載入在同一個位置，其餘畫面保持不動。Facebook 留言修復中，目前還載不出來
- **收藏**：讀信時按右上角的星號，收進「收藏」，彈出視窗也找得到
- **無聲影片預覽**：點 YouTube 縮圖會無聲開始播放，再點喇叭才有聲音
- **中英文介面**：在彈出視窗切換 EN／中文，整個介面跟著換
- 分頁標題和圖示換成「收件匣 - 郵件」

## 支援的網站

Facebook、Instagram、Threads、YouTube、X、Reddit、巴哈姆特、104 人力銀行、104 履歷診療室。

網站改版時畫面可能跑掉；遇到沒辦法轉成收件匣的頁面（例如登入、驗證頁、單一商品頁），會直接顯示原本的網頁，不會擋住你。

## 它不會做什麼

- **不是爬蟲**：不會自己去抓、整理或蒐集網站的資料
- **不傳送任何資料**：沒有伺服器、沒有追蹤、不上傳任何東西。唯一的請求，是你在讀取窗格打開一則 Reddit 貼文時，向 Reddit 本身唯讀取得那則貼文的留言（和 Reddit 網頁自己載入的資料相同）；不會發文，也不會傳給任何其他地方
- **不替你操作**：不會自動按讚、留言、追蹤、私訊、應徵或購買，只會導頁和捲動
- **不改網站內容**：只用 CSS 和少量畫面標記換外觀；關掉擴充功能，網頁馬上變回原樣
- 只讀取**頁面上已經顯示出來**的文字和圖片，在你自己的瀏覽器裡重新排版，離開頁面就沒了

只需要 `storage` 權限，用來記住「開或關」、介面語言和你收藏的項目，全部只存在你自己的瀏覽器裡。

## 安裝

OwOlook 沒有上架 Chrome 線上應用程式商店，要自己用「未封裝項目」的方式載入。Chrome 和 Edge、Brave、Arc 等 Chromium 瀏覽器都能用。

1. 取得檔案，二選一：
   - **ZIP**：在 GitHub 按 **Code → Download ZIP**，解壓縮到一個會長期保留的位置（如果你會清「下載」資料夾，就不要放那裡）
   - **git**：`git clone https://github.com/chase5ws/2026_OwOlook.git`
2. 在網址列打開 `chrome://extensions`（Edge 是 `edge://extensions`）
3. 右上角打開 **開發人員模式**
4. 按 **載入未封裝項目**，選有 `manifest.json` 的那個資料夾（ZIP 解開若是資料夾裡還有一層資料夾，要選裡面那層）
5. 清單裡出現 OwOlook 後，點工具列的拼圖圖示，把它釘選起來，按鈕就會一直顯示
6. 打開支援的網站（例如 YouTube）並重新整理。按 `Alt+Shift+M` 或工具列按鈕可以開關外觀

資料夾請保留：Chrome 是從這個資料夾載入擴充功能，刪掉或搬走就會失效。

### 更新

1. 用新下載的檔案取代資料夾，或在資料夾裡執行 `git pull`
2. 到 `chrome://extensions`，按 OwOlook 上的重新載入箭頭
3. 重新整理已開著的網頁

擴充功能卡片上會顯示版本號和 commit，可以確認是不是最新版。

### 常見問題

- **出現「資訊清單檔案遺失或無法讀取」**：選錯資料夾了，要選直接含有 `manifest.json` 的那層
- **網頁沒有變化**：載入或重新載入擴充功能後，要重新整理網頁
- **`Alt+Shift+M` 沒反應**：可能被其他程式占用，到 `chrome://extensions/shortcuts` 改快捷鍵
- **Chrome 啟動時提醒「停用開發人員模式擴充功能」**：未封裝的擴充功能都會這樣，關掉提醒即可

## 開關

- 點工具列上的 OwOlook 圖示，切換外觀開或關
- 或按 `Alt+Shift+M` 一鍵開關（可在 `chrome://extensions/shortcuts` 改）
- 頁面頂欄右邊的「⋯」→「顯示原網頁」也能關掉

## 作者

Chase Tseng

- 專案：https://github.com/chase5ws/2026_OwOlook
- GitHub 個人頁：https://github.com/chase5ws
- 網站：https://chase5ws.com
- LinkedIn：https://www.linkedin.com/in/chase5ws/
- 問題與錯誤回報：support@chase5ws.com，或直接開 issue／PR

## 版權與商標

- 程式碼全部自己撰寫，沒有使用任何第三方程式庫、字型檔或圖片；圖示由 `scripts/make-icons.mjs` 自行產生，是簡單的幾何圖形
- 不含 Microsoft、Apple、Meta、Google 等公司的標誌、圖示或圖片檔；macOS 偽裝畫面用的是自己畫的蘋果風格圖形（偏白帶一點淡黃、咬口在右側），不是正版標誌，其餘只用文字和進度條
- 名稱用 OwOlook，不使用 Outlook、Windows、macOS 的商標當作產品名；文中出現的網站、系統名稱只是說明相容對象，屬於各自的所有者

## 免責聲明

本專案與 Microsoft、Apple、104 人力銀行、Meta、Google、X Corp.、Reddit、巴哈姆特無關，也未經其授權或背書。Outlook、Windows 是 Microsoft 的商標，macOS 是 Apple 的商標，各網站名稱屬於其所有者，這裡只是描述風格。本專案為免費、非商業用途，沒有拿來營利，也沒有用於爬蟲或蒐集資料，只是一個畫面濾鏡。使用各網站時請自行遵守其服務條款。本工具請在不影響工作的前提下當作娛樂使用。

## 開發

```bash
npm test          # 檢查 manifest、語法、樣式範圍、各站解析器
npm run icons     # 重新產生圖示
```

結構與新增網站的方法，請見上方英文的「Development」一節（檔案名稱相同）。

## 版本號

版本號是 `0.9.N`，N 是 GitHub 的提交次數，旁邊會顯示提交代號（例如 `0.9.58 · b9a6344`）。這個代號是這個版本所根據的上一個提交，因為提交沒辦法把自己的代號寫進自己裡面。每次提交時，git hook（`.githooks/pre-commit`，用 `npm run setup` 啟用）會自動更新 `manifest.json` 和 `package.json`，彈出視窗最下面也會顯示。

## License

MIT
