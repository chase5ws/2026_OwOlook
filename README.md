# OwOlook · ver 83

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/brand/logo-dark.png"><img src="assets/brand/logo.png" width="128" alt="OwOlook logo"></picture></p>

把 9 個網站換成郵件收件匣外觀的 Chrome 擴充（只換外觀、不爬資料） · A Chrome extension that skins 9 sites as a mail inbox (visual only, no scraping)

![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black) ![Chrome](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white) ![Deploy](https://img.shields.io/badge/deploy-load%20unpacked-lightgrey) ![License](https://img.shields.io/badge/license-MIT-blue)

介紹簡報 / Slides: https://chase5ws.com/os/slides/owolook/ · 作者網站 / Author: https://chase5ws.com

## 1. 概覽 / Overview

上班時想滑一下社群或看影片，但畫面一眼就看得出不是在工作；而市面上的「偽裝」工具多半要上傳資料、要很多權限，或會改動網站內容。

At work you may want a quick look at social media or a video, but the screen makes it obvious you are not working. Most "disguise" tools need broad permissions, send data somewhere, or change the site itself.

OwOlook 是一個 Manifest V3 Chrome 擴充：content script 只讀取頁面上已經顯示的文字和圖片，由每個網站各自的解析器轉成 `{key, href, from, subject, preview, body, time, images}`，再在自己的瀏覽器裡排成郵件清單與讀取窗格；所有樣式都掛在 `html.ols-on` 底下，關掉就完全恢復原網頁。唯一權限是 `storage`。

OwOlook is a Manifest V3 Chrome extension. Its content scripts read only the text and images already on the page, per-site parsers turn them into `{key, href, from, subject, preview, body, time, images}`, and the extension lays them out as a mail list and reading pane in your own browser. Every style rule is scoped under `html.ols-on`, so turning it off restores the original page. The only permission is `storage`.

結果：支援 Facebook、Instagram、Threads、YouTube、X、Reddit、巴哈姆特、104 人力銀行與 104 履歷診療室；給想讓上班多一點樂趣的一般使用者。專案開始於 2026-12。

Result: works on Facebook, Instagram, Threads, YouTube, X, Reddit, Bahamut, 104 and the 104 Resume Clinic, for anyone who wants work to be a little more fun. Started 2026-12.

> OwOlook 只是一個「濾鏡」擴充功能：只換畫面的樣子，不是爬蟲，也不會改動網站的內容、帳號或資料。 / OwOlook is only a visual filter. It is not a scraper or crawler, and it changes nothing about the sites, your accounts or your data.

## 2. 功能 / Features

- **網站變收件匣 / Sites become an inbox** — 動態、貼文、影片、文章、職缺排成郵件清單（寄件者、主旨、預覽、時間），點一封在讀取窗格看全文與圖片 / Feeds, posts, videos, articles and jobs become a mail list; click one to read it with images in the reading pane.
- **圖片放大 / Image zoom** — 點圖在讀取窗格內放大，再點縮回 / Click an image to enlarge it inside the pane, click again to shrink.
- **老闆鍵 / Boss key** — `Esc` 一鍵換成幾封假的工作郵件，再按一次回來 / `Esc` swaps in fake work emails; press again to return.
- **偽裝畫面 / Cover screens** — 「資料夾」群組點開是全螢幕假更新畫面：會議紀錄＝macOS 更新 1 小時、專案文件＝macOS 3 小時、報表＝Windows 1 小時、客戶往來＝Windows 3 小時；點畫面或按 `Esc` 離開 / Folder entries open full-screen fake macOS/Windows update screens (1 h or 3 h); click or `Esc` to leave.
- **留言區 / Comments** — Reddit 留言直接顯示在讀取窗格貼文下方，往下滑再多載入；X、Threads 按「查看留言」在同一位置載入；Facebook 留言透過貼文對話框讀取，舊版說明標示仍在修復中 / Reddit comments appear under the post and load more on scroll; X and Threads load them in place via "View comments"; Facebook comments are read from the post dialog and were marked as still being fixed.
- **收藏 / Saved** — 讀信時按星號收進「收藏」，彈出視窗也看得到 / Star an item to keep it in "Saved", also listed in the popup.
- **無聲影片預覽 / Muted video preview** — 點 YouTube 縮圖無聲播放，點喇叭才有聲音 / Click a YouTube thumbnail to play muted; click the speaker for sound.
- **隱藏圖片 / Hide images** — 工具列按鈕切換 `dimImages` / A toolbar button toggles `dimImages`.
- **中英文介面 / English and Chinese UI** — 在彈出視窗切換 EN／中文，整個介面跟著換（`_locales/en`、`_locales/zh_TW`、`src/i18n.js`） / Switch in the popup and the whole UI follows.
- **分頁偽裝 / Tab disguise** — 分頁標題和圖示換成「收件匣 - 郵件」 / The tab title and icon become "Inbox - Mail".
- **開關 / Toggle** — 工具列圖示、`Alt+Shift+M`，或頁面「⋯」→「顯示原網頁」；關閉時圖示顯示 `off` 徽章 / Toolbar icon, `Alt+Shift+M`, or "⋯" → "Show original page"; an `off` badge shows when disabled.

網站改版時畫面可能跑掉；無法轉成收件匣的頁面（登入、驗證頁、單一商品頁等）會直接顯示原網頁。 / Sites change often and the layout may break; pages that can't become an inbox (login, verification, single product pages) show the original page.

### 截圖 / Screenshots

<p align="center">
  <img src="docs/screenshot-youtube.jpg" width="49%" alt="YouTube disguised as an Outlook inbox">
  <img src="docs/screenshot-bahamut.jpg" width="49%" alt="Bahamut forum disguised as an Outlook inbox">
</p>
<p align="center"><sub>左：YouTube　右：巴哈姆特論壇 · Left: YouTube · Right: Bahamut forum</sub></p>

## 3. 系統架構 / System Architecture

```mermaid
flowchart LR
    U["使用者 / User"] --> TAB
    subgraph PC["User's PC - Chrome"]
        subgraph EXT["OwOlook extension MV3"]
            BG["background.js<br/>service worker"]
            POP["popup.html + popup.js"]
            ST[("chrome.storage.local<br/>enabled, lang, saved, dimImages")]
        end
        subgraph TAB["Site tab - content scripts"]
            BOOT["boot.js<br/>hide page while loading"]
            SHELL["shell.js<br/>top bar, ribbon, folders"]
            PAR["parsers/*.js<br/>DOM to mail rows"]
            UI["inbox-ui.js<br/>mail list, reading pane"]
            SITE["sites/social.js<br/>sites/104-clinic.js"]
            DIS["disguise.js<br/>cover screens"]
            CM["comments.js<br/>Reddit comments"]
            CSS["frame, inbox, social, 104 CSS<br/>scoped to html.ols-on"]
        end
    end
    DOM["網站頁面 DOM / Site page DOM"] -->|"read text and images"| PAR
    SITE --> PAR
    PAR --> UI
    SHELL --> UI
    UI <-->|"get / set"| ST
    POP <-->|"get / set"| ST
    BG <-->|"toggle enabled"| ST
    SHELL -->|"runtime.sendMessage toggle-skin"| BG
    CM -->|"HTTPS GET same-origin .json"| RD["reddit.com"]
```

| 元件 / Component | 職責 / Responsibility | 技術 / Tech |
|---|---|---|
| `src/background.js` | `Alt+Shift+M` 指令、`toggle-skin` 訊息、`off` 徽章 / Shortcut, toggle message, badge | MV3 service worker, `chrome.commands`, `chrome.action` |
| `src/boot.js` | 載入中先遮住原頁避免閃爍 / Hides the page during load to avoid flashes | Content script at `document_start` |
| `src/shell.js` | 共用外框（頂欄、ribbon、資料夾窗格）、開關、分頁標題 / Shared frame, on/off, tab title | DOM, `chrome.storage` |
| `src/parsers/*.js` | 每站一個解析器（Facebook、Instagram、Threads、YouTube、X、Reddit、巴哈姆特、104） / One parser per site | DOM queries |
| `src/inbox-ui.js` | 郵件清單、讀取窗格、收藏 / Mail list, reading pane, saved items | DOM with `textContent` only |
| `src/sites/social.js`, `src/sites/104-clinic.js` | 各站資料夾、收件匣或原網頁判斷 / Per-site folders and inbox-or-original logic | Vanilla JS |
| `src/comments.js` | 同站唯讀讀取 Reddit 留言 JSON / Read-only same-site Reddit comment JSON | `fetch` same-origin |
| `src/disguise.js` | 假更新偽裝畫面與老闆鍵 / Fake update screens and boss key | Vanilla JS, CSS |
| `src/popup.*` | 開關、語言、收藏清單、版本號 / Toggle, language, saved list, version | Popup page |
| `src/i18n.js`, `_locales/` | 介面字串中英對照（儲存鍵 `ols-lang`）；擴充名稱與描述依 `_locales/en`、`zh_TW` / UI string table and localized name/description | Vanilla JS, Chrome i18n |
| `scripts/bump-version.mjs` | pre-commit 時寫入 `version` 與 `version_name` / Stamps version fields at pre-commit | Node |
| `test/helpers/mini-dom.mjs` | 測試用的極簡 DOM，讓解析器在 Node 裡跑 fixtures / Minimal DOM so parsers run on fixtures in Node | Node |

## 4. 主要流程 / Workflow

開啟支援網站並轉成收件匣。 / Opening a supported site and turning it into an inbox.

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant T as Site tab
    participant CS as Content scripts
    participant S as chrome.storage.local
    participant BG as background.js
    U->>T: Open youtube.com
    T->>CS: Inject boot.js, shell.js, parsers, inbox-ui.js at document_start
    CS->>T: boot.js covers the page while loading
    CS->>S: get enabled, lang, saved
    S-->>CS: enabled = true
    CS->>T: Add html.ols-on and draw shell
    CS->>T: Parser reads visible posts from the DOM
    CS->>CS: Build rows {from, subject, preview, time, images}
    CS-->>U: Mail list and reading pane
    U->>CS: Click a row
    CS-->>U: Body and images in the reading pane
    U->>BG: Alt+Shift+M
    BG->>S: set enabled = false
    S-->>CS: storage.onChanged
    CS->>T: Remove html.ols-on, original page returns
    BG->>BG: Badge shows off
```

1. 所有 CSS 規則都以 `html.ols-on` 開頭，所以移除這個 class 就等於關掉外觀，不需要重新整理。 / Every CSS rule starts with `html.ols-on`, so removing the class turns the skin off without a reload.
2. 網站文字一律用 `textContent` 寫入，不會把網站 HTML 直接插進畫面。 / Site text is written with `textContent` only; site HTML is never injected.
3. 解析不到內容的頁面回傳空清單，外觀退回原網頁。 / When a parser finds nothing it returns an empty list and the original page is shown.
4. `background.js` 對連續觸發做 400 ms 防抖。 / `background.js` debounces toggles by 400 ms.

## 5. 資料模型與介面 / Data Model & Interfaces

沒有伺服器與資料庫；介面是擴充的 manifest、儲存鍵與解析器輸出格式。 / No server or database; the interfaces are the manifest, storage keys and parser output.

**解析器輸出 / Parser output**（每列 / per row）

```json
{ "key": "id", "href": "https://...", "from": "sender", "subject": "title", "preview": "text", "body": "full text", "time": "when", "images": ["https://..."] }
```

**chrome.storage.local 鍵 / keys**

| 鍵 / Key | 說明 / Description |
|---|---|
| `enabled` | 外觀開關，預設 `true` / Skin on or off, default `true` |
| `lang` | 介面語言，預設依瀏覽器語言 / UI language, defaults to the browser language |
| `saved` | 收藏的項目清單 / Saved items |
| `dimImages` | 隱藏圖片開關 / Hide-images toggle |

**Manifest 介面 / Manifest interfaces**

| 項目 / Item | 值 / Value |
|---|---|
| 權限 / Permissions | `storage`（僅此一項 / only this） |
| 指令 / Command | `toggle-skin`，預設 `Alt+Shift+M` / default `Alt+Shift+M` |
| Content scripts | `https://resume-clinic.104.com.tw/*`；以及 Facebook、Instagram、Threads（`.com` / `.net`）、YouTube、104、`*.gamer.com.tw`、X / Twitter、Reddit / old.reddit（皆 HTTPS，`document_start`） |
| 執行期訊息 / Runtime message | `{ type: "toggle-skin" }` 由頁面送往 background / page to background |

**唯一的網路請求 / The only network request**

| Method | Path | 說明 / Description | Auth |
|---|---|---|---|
| GET | `/comments/<id>.json?limit=100&depth=3&raw_json=1`（同站 reddit.com / same-origin reddit.com） | 讀取你在讀取窗格打開的那則 Reddit 貼文留言，與 Reddit 網頁自己載入的資料相同 / Comments of the Reddit post you opened, the same data Reddit's page loads | 瀏覽器既有同站 cookie / browser's own same-origin cookies |

## 6. 技術棧 / Tech Stack

| 層 / Layer | 技術 / Technology | 選用原因 / Why |
|---|---|---|
| 平台 / Platform | Chrome Extension Manifest V3 | Chrome、Edge、Brave、Arc 都能載入 / Loads in Chrome and Chromium browsers |
| 語言 / Language | 原生 JavaScript、CSS / vanilla JavaScript, CSS | 無第三方程式庫、無建置；權限與相依最少 / No third-party libraries or build; minimal surface |
| 多語系 / i18n | `_locales/en`, `_locales/zh_TW`, `src/i18n.js` | Chrome 內建 i18n 加執行期切換 / Built-in i18n plus runtime switch |
| 圖示 / Icons | `scripts/make-icons.mjs` 產生的幾何圖形 / generated geometric shapes | 不使用任何他人圖檔 / No third-party image files |
| 測試 / Tests | `node:test` + `test/helpers/mini-dom.mjs` + HTML fixtures | 不需瀏覽器即可測解析器 / Tests parsers without a browser |
| 版本 / Versioning | `scripts/bump-version.mjs`, `.githooks/pre-commit` | 版本號 `0.9.N` 自動跟 commit 數 / Auto `0.9.N` from commit count |

## 7. 目錄結構 / Directory Layout

```text
.
├── manifest.json               # MV3 manifest：權限、指令、content scripts / permissions, command, content scripts
├── package.json                # npm 指令 test、icons、version、setup / scripts
├── _locales/{en,zh_TW}/        # 擴充名稱與說明的翻譯 / extension strings
├── icons/                      # 16、48、128 px 圖示 / icons
├── src/
│   ├── background.js           # 快捷鍵、開關、off 徽章 / shortcut, toggle, badge
│   ├── boot.js                 # 載入中遮住原頁 / hide page while loading
│   ├── i18n.js                 # 介面語言 / UI language
│   ├── shell.js                # 共用外框與開關 / shared frame and toggle
│   ├── inbox-ui.js             # 郵件清單與讀取窗格 / mail list and reading pane
│   ├── comments.js             # Reddit 留言（同站唯讀） / Reddit comments, same-origin read-only
│   ├── disguise.js             # 偽裝畫面與老闆鍵 / cover screens, boss key
│   ├── popup.html, popup.js    # 彈出視窗 / popup
│   ├── frame.css, inbox.css, social.css, 104.css  # 皆以 html.ols-on 開頭 / all scoped to html.ols-on
│   ├── parsers/                # common, facebook, instagram, threads, youtube, x, reddit, bahamut, job104
│   └── sites/                  # social.js、104-clinic.js：各站資料夾與判斷 / per-site logic
├── scripts/
│   ├── make-icons.mjs          # 產生圖示 / generate icons
│   └── bump-version.mjs        # 寫入 0.9.N 與 commit hash / write version and hash
├── .githooks/pre-commit        # 每次 commit 更新版本號 / bump version on commit
├── test/
│   ├── extension.test.mjs      # manifest、語法、樣式範圍、網路呼叫檢查 / manifest, syntax, scope, network checks
│   ├── parsers.test.mjs        # 各站解析器 / site parsers
│   ├── helpers/mini-dom.mjs    # 輕量 DOM / tiny DOM for tests
│   └── fixtures/*.html         # 各站頁面樣本 / page fixtures
├── docs/
│   ├── screenshot-*.jpg        # 截圖 / screenshots
│   └── tasks/                  # 開發任務紀錄 / task notes
└── .github/workflows/readme-ver.yml  # README 標題版本號 / README version
```

## 8. 安裝與執行 / Setup & Run

OwOlook 沒有上架 Chrome 線上應用程式商店，要用「載入未封裝項目」安裝；Chrome 與 Edge、Brave、Arc 等 Chromium 瀏覽器都能用。

OwOlook is not on the Chrome Web Store; load it as an unpacked extension in Chrome or a Chromium browser such as Edge, Brave or Arc.

1. **取得檔案 / Get the files** — [Download ZIP](https://github.com/chase5ws/2026_OwOlook/archive/refs/heads/main.zip) 並解壓到會長期保留的位置，或 `git clone https://github.com/chase5ws/2026_OwOlook.git` / unzip somewhere you will keep, or clone.
2. **擴充功能頁 / Extensions page** — 網址列輸入 `chrome://extensions`（Edge：`edge://extensions`）。
3. **開發人員模式 / Developer mode** — 打開右上角開關 / turn on the top-right switch.
4. **載入 / Load** — 按「載入未封裝項目 / Load unpacked」，選直接含有 `manifest.json` 的資料夾（ZIP 若多一層要選裡面那層） / choose the folder that directly contains `manifest.json`.
5. **釘選 / Pin** — 點拼圖圖示把 OwOlook 釘到工具列 / pin it from the puzzle icon.
6. **使用 / Use** — 打開 YouTube 等支援網站並重新整理；`Alt+Shift+M` 開關外觀 / open a supported site, refresh, and toggle with `Alt+Shift+M`.

資料夾請保留：Chrome 從這個資料夾載入擴充，刪掉或搬走就會失效。 / Keep the folder: Chrome loads the extension from it.

**更新 / Update**: 取代資料夾或 `git pull` → 在 `chrome://extensions` 按 OwOlook 的重新載入 → 重新整理開著的網頁。擴充卡片顯示版本號與 commit。 / Replace the folder or `git pull`, reload OwOlook at `chrome://extensions`, refresh open pages. The card shows the version and commit.

**常見問題 / Troubleshooting**

- 「資訊清單檔案遺失或無法讀取 / Manifest file is missing or unreadable」：選錯資料夾，要選直接含 `manifest.json` 的那層 / wrong folder.
- 網頁沒變化 / Nothing changes：載入或重新載入擴充後要重新整理網頁 / refresh the page after loading.
- `Alt+Shift+M` 沒反應 / does nothing：到 `chrome://extensions/shortcuts` 改快捷鍵 / change it there.
- 啟動時提醒停用開發人員模式擴充 / Developer-mode warning on startup：未封裝擴充都會這樣，關掉即可 / normal for unpacked extensions.

**開發 / Development**

```bash
npm test          # manifest、語法、樣式範圍、各站解析器 / manifest, syntax, style scope, parsers
npm run icons     # 重新產生圖示 / regenerate icons
npm run setup     # 啟用 .githooks（每次 commit 自動更新版本號） / enable the version hook
```

新增網站：在 `src/sites/social.js` 加網域、資料夾與解析器，再把網址與檔案加進 `manifest.json` 的 `content_scripts`。 / To add a site, add its domain, folders and parser in `src/sites/social.js`, then its URL and files to `content_scripts` in `manifest.json`.

| 變數 / Variable | 必填 / Required | 說明 / Description |
|---|---|---|
| （無 / none） | — | 擴充不讀環境變數；設定存在 `chrome.storage.local` / The extension reads no environment variables; settings live in `chrome.storage.local` |

## 9. 測試 / Testing

```bash
npm test    # node --test test/*.test.mjs
```

目前 32 個測試全部通過（`extension.test.mjs` 11 個、`parsers.test.mjs` 21 個）。 / 32 tests currently pass (11 in `extension.test.mjs`, 21 in `parsers.test.mjs`).

- **擴充檢查 / Extension checks** — MV3 且只有 `storage` 權限、manifest 列出的檔案都存在、content scripts 只跑在 HTTPS、所有腳本可解析、所有樣式都以 `html.ols-on` 開頭、CSS 括號平衡、腳本沒有網路呼叫（`comments.js` 只能同站唯讀讀取留言 JSON）。 / MV3 with `storage` only, files exist, HTTPS-only matches, scripts parse, styles scoped to `html.ols-on`, balanced braces, no network calls except `comments.js` reading same-site comment JSON.
- **解析器 / Parsers** — 用 `test/fixtures/*.html` 與 `mini-dom` 驗證 Threads、YouTube、Facebook（貼文與留言）、Instagram、104、巴哈姆特、X、Reddit 的列擷取、去重、略過廣告與雜訊，並確認介面只用 `textContent` 寫入網站文字。 / Row extraction, dedupe, ad and noise filtering for each site using fixtures, plus a check that the UI writes site text with `textContent` only.

手動檢查：載入擴充後打開各支援網站，確認收件匣、讀取窗格、`Esc` 老闆鍵、偽裝畫面與 `Alt+Shift+M` 開關。 / Manual check: load the extension, open each site, and verify the inbox, reading pane, `Esc`, cover screens and `Alt+Shift+M`.

## 10. 部署與 CI/CD / Deployment & CI/CD

```mermaid
flowchart LR
    DEV["git commit"] --> HOOK[".githooks/pre-commit<br/>bump-version.mjs --next"]
    HOOK -->|"manifest.json, package.json<br/>0.9.N + hash"| PUSH["git push to main"]
    PUSH --> RV["readme-ver.yml<br/>number README ver N"]
    RV -->|"README: ver N [skip ci]"| MAIN["main branch on GitHub"]
    PUSH --> MAIN
    MAIN --> ZIP["GitHub Download ZIP<br/>or git clone"]
    ZIP --> LOAD["chrome://extensions<br/>Load unpacked"]
```

| Workflow | 觸發 / Trigger | 做什麼 / What it does |
|---|---|---|
| `readme-ver.yml` | 推送到預設分支（非 bot） / push to the default branch (not by the bot) | 計算人為 commit 數 N，把 README 標題改成 `· ver N` 並以 `[skip ci]` 提交 / Writes `· ver N` into the README title |
| `.githooks/pre-commit`（本機 / local） | 每次 `git commit`（需先 `npm run setup`） / every commit after `npm run setup` | 寫入 `version` = `0.9.N`（N = commit 數）與 `version_name` = 上一個 commit 的短 hash / Writes `0.9.N` and the previous commit's short hash |

發布方式：沒有打包或商店上架；使用者從 GitHub 下載 ZIP 或 clone 後以「載入未封裝項目」安裝。版本號旁的 hash 是這個版本所根據的上一個提交，因為提交無法包含自己的 hash。

Release: no packaging or store listing; users download the ZIP or clone from GitHub and load it unpacked. The hash next to the version is the commit the build is based on, because a commit cannot contain its own hash.

## 11. 安全與限制 / Security & Limitations

- **不是爬蟲 / Not a scraper** — 不會自己去抓、整理、儲存或匯出網站資料 / never collects, stores or exports site data.
- **不傳送任何資料 / Sends nothing** — 沒有伺服器、沒有追蹤、不上傳；唯一的請求是向 Reddit 本身唯讀取得你打開那則貼文的留言 / no server, no tracking, no uploads; the only request is a read-only GET to Reddit for the post you opened.
- **不替你操作 / Does not act for you** — 不自動按讚、留言、追蹤、私訊、應徵或購買，只導頁和捲動 / no auto-likes, comments, follows, messages, applications or purchases.
- **不改網站內容 / Does not change site content** — 只用 CSS 與少量畫面標記；關掉擴充立即復原 / CSS and a few markers only; off restores the page.
- 只讀取頁面上**已經顯示**的文字和圖片，在你自己的瀏覽器裡重新排版，離開頁面就沒了。 / It only reads what is already shown and re-lays it out locally; leave the page and it is gone.
- 唯一權限 `storage`，只存開關、語言與收藏，全部留在自己的瀏覽器；content scripts 只在 HTTPS 網站執行（有測試把關）。 / The only permission is `storage`; content scripts run on HTTPS only (enforced by tests).
- 限制：網站改版時版面可能跑掉；Facebook 留言舊版說明標示修復中；未上架商店，Chrome 啟動時會提醒開發人員模式擴充。 / Limits: site redesigns can break the layout; Facebook comments were marked as being fixed; not on the Web Store, so Chrome shows a developer-mode warning.

**版權與商標 / Copyright and trademarks**

- 程式碼全部自己撰寫，沒有第三方程式庫、字型檔或圖片；圖示由 `scripts/make-icons.mjs` 產生的簡單幾何圖形。 / All code is original, with no third-party libraries, fonts or images; icons are generated geometric shapes.
- 不含 Microsoft、Apple、Meta、Google 等公司的標誌或圖檔；macOS 偽裝畫面用的是自己畫的蘋果風格圖形（偏白帶淡黃、咬口在右），不是正版標誌，其餘只用文字和進度條。 / No logos or image files from Microsoft, Apple, Meta, Google or others; the macOS cover uses an original apple-style drawing, not the real logo.
- 名稱用 OwOlook，不使用 Outlook、Windows、macOS 商標當產品名；網站與系統名稱只用來說明相容對象。 / The product name does not use Outlook, Windows or macOS trademarks; site and system names only describe compatibility.

**免責聲明 / Disclaimer**: 本專案與 Microsoft、Apple、104 人力銀行、Meta、Google、X Corp.、Reddit、巴哈姆特無關，也未經其授權或背書。Outlook、Windows 是 Microsoft 的商標，macOS 是 Apple 的商標，各網站名稱屬於其所有者，這裡只是描述風格。本專案免費、非商業，沒有用於爬蟲或蒐集資料，只是畫面濾鏡。使用各網站時請自行遵守其服務條款，並在不影響工作的前提下當作娛樂使用。

This project is not affiliated with, authorized or endorsed by Microsoft, Apple, 104 Corporation, Meta, Google, X Corp., Reddit or Bahamut. Outlook and Windows are trademarks of Microsoft, macOS is a trademark of Apple, and every site name belongs to its owner; they are mentioned only to describe a visual style. This project is free and non-commercial, not used for scraping or collecting data; it is only a visual filter. Follow each site's terms of service and use it for fun, without getting in the way of your work.

## 12. 開發方法與歷程 / Development Method & History

### 開發方法 / Method

- **任務說明檔驅動 / Task-spec driven** — 每一輪改版先在 `docs/tasks/*.md` 寫任務說明（需求、參考、驗收項目 A–I 等），再交給 AI 代理實作；commit 訊息「派工郭靖：…照 repo 的 docs/tasks/… 做」記錄了這個流程，`inbox-rebuild.md` 也記下參考的開源主題專案。 / Each iteration starts with a task spec in `docs/tasks/*.md` that an AI agent implements; commit messages record the dispatch, and `inbox-rebuild.md` names the open-source theme it was modelled on.
- **AI 協作開發 / AI-assisted development** — 多數 commit 帶 `Co-Authored-By: Claude`；兩個作者帳號（本機與 GitHub 網頁）交錯提交，有 2 個合併 commit。 / Most commits carry a Claude co-author; two author identities alternate, with 2 merge commits.
- **測試 / Testing** — `node --test`（32 個）在本機執行：manifest 與權限檢查、所有 CSS 以 `html.ols-on` 開頭、腳本不得有網路呼叫，以及用 `test/fixtures/*.html` 與自製 `mini-dom` 驗證每個解析器；沒有 CI 測試。 / 32 local `node --test` tests for manifest, permissions, CSS scoping, no-network rules and each parser against saved HTML fixtures; no CI tests.
- **版本 / Versioning** — 本機 `.githooks/pre-commit` 每次提交把 `manifest.json` 版本寫成 `0.9.N` 與上一個 commit hash（`cd0a6ad`、`1b2ef64`）；`readme-ver.yml` 另把 `ver N` 寫進 README 標題。 / A pre-commit hook stamps `0.9.N` plus the previous hash; `readme-ver.yml` stamps the README title.
- **快速回退 / Fast reverts** — 不合適的方向直接 `git revert`（2026-12-16 撤回 v1.0 重寫的 3 個 commit）。 / Wrong directions are reverted outright (three v1.0 commits on 2026-12-16).

### 時間軸 / Timeline

```mermaid
timeline
    title OwOlook development
    2026-12-15 : Mail Skin for the 104 Resume Clinic in Gmail and Outlook looks
               : Outlook-only skin, Facebook, Instagram, Threads, YouTube, Bahamut added
               : Task specs in docs/tasks drive AI agent work
               : v0.8.0 with saved items, FB group folders, Shopee inbox
    2026-12-16 : Merge with X, Reddit, cover screens, search and native fallback
               : Renamed OwOlook, i18n, image lightbox
               : Freeze fixes by throttling observers : Shopee removed
               : v1.0 CSS-filter rebuild reverted, inbox view kept
               : Version 0.9.N from the commit count
               : Comments inside the reading pane for Reddit, X, Threads, Facebook
    2026-12-17 : Facebook permalink and comment dialog fixes
               : README to the unified spec, ver N, logo
```

### 關鍵決策 / Key Decisions

| 日期 / Date | 決策 / Decision | 原因 / Why | 影響 / Impact |
|---|---|---|---|
| 2026-12-15 | 只保留 Outlook 外觀，擴充到 FB、IG、Threads、YouTube、巴哈（`bf7097f`） / Outlook look only, more sites | Commit 只記錄改動 / Only the change is recorded | 從單一網站外觀變成多站收件匣 / From one site to a multi-site inbox |
| 2026-12-15 | 各網站改成「真的收件匣」介面（`docs/tasks/inbox-rebuild.md`） / Real inbox UI per site | 作者指定參考一個把 Threads 重畫成郵件清單的開源主題（任務說明） / The owner pointed to an open-source Threads theme | 解析器輸出統一的郵件列格式 / Parsers emit one mail-row shape |
| 2026-12-16 | 節流頁面觀察器、標題監看防抖、清單分頁載入（`7c4a465`、`7bda374`、`7873237`） / Throttle observers, debounce title watcher, paged list | 修正 Shopee 與 X 頁面凍結（commit 訊息） / Fixes Shopee and X freezes | 解析不再拖慢原網頁 / Parsing no longer stalls the page |
| 2026-12-16 | 移除蝦皮支援（`eca2f05`） / Remove Shopee support | Commit 只記錄改動 / Only the change is recorded | 支援網站剩 9 個 / Nine supported sites remain |
| 2026-12-16 | 撤回 v1.0「純 CSS 濾鏡」重寫與相關 2 個 commit（`299f5f8`、`6877234`、`af83758`） / Revert the v1.0 CSS-filter rebuild | Commit 只記錄撤回；下一個 commit 為「回到收件匣檢視」（`c9bac2e`） / Only the revert is recorded; the next commit returns to the inbox view | 保留解析器加收件匣架構 / Parser-plus-inbox design kept |
| 2026-12-16 | 版本號改為 `0.9.N` 跟著 commit 數，旁邊顯示 hash（`cd0a6ad`、`1b2ef64`） / Version follows commit count | Commit 只記錄改動 / Only the change is recorded | pre-commit hook 自動寫入 / Stamped by a pre-commit hook |
| 2026-12-16 | 加入非商業免責聲明（`7bda374`），macOS 偽裝畫面改用自繪蘋果風格圖形（`c9bac2e`） / Non-commercial disclaimer, original apple-style drawing | README 說明不使用他牌標誌與商標當產品名 / README states no third-party logos or trademarked names | 見第 11 節版權與商標 / See section 11 |
| 2026-12-17 | Facebook 留言改從動態中的貼文開啟，取消連結預載（`0c39fb6`），後續改依標籤找留言數按鈕（`5b586f4`） / Facebook comments opened from the feed post | Commit 只記錄改動 / Only the change is recorded | 留言在讀取窗格內顯示，不離開收件匣 / Comments stay inside the reading pane |

## 13. 術語表 / Glossary

| 術語 / Term | 說明 / Meaning |
|---|---|
| MV3 (Manifest V3) | Chrome 擴充目前的規格，背景改用 service worker / Current Chrome extension platform |
| Content script | 注入網站頁面、可讀寫該頁 DOM 的擴充腳本 / Extension script running inside a site's page |
| `document_start` | 頁面 DOM 建立前就注入，讓 `boot.js` 先遮住原頁 / Injection before the DOM is built |
| Service worker | MV3 擴充的背景程式，閒置時會被關閉 / MV3 background script, stopped when idle |
| `chrome.storage.local` | 擴充專用的本機鍵值儲存 / Extension key-value storage on the device |
| `chrome.commands` | 擴充的鍵盤快捷鍵 API（`Alt+Shift+M`） / Keyboard shortcut API |
| 解析器 / Parser | 把某個網站的 DOM 轉成統一郵件列的函式 / Function turning one site's DOM into mail rows |
| 讀取窗格 / Reading pane | Outlook 風格右側顯示全文的區域 / Outlook-style pane showing the full item |
| 老闆鍵 / Boss key | 按 `Esc` 立即切到偽裝畫面 / `Esc` switches to a cover screen instantly |
| 偽裝畫面 / Cover screen | 假的系統更新畫面 / Fake system-update screen |
| MutationObserver | 監看 DOM 變化的瀏覽器 API；本專案節流它避免凍結 / DOM change watcher, throttled here |
| 防抖 / Debounce | 連續觸發時只處理最後一次 / Handle only the last of rapid events |
| `textContent` | 只寫入純文字的 DOM 屬性，避免插入網站 HTML / Plain-text DOM write, no HTML injection |
| Fixture | 存下來的網站 HTML 片段，供解析器測試使用 / Saved HTML used by parser tests |
| Git hook | 在 git 動作前後自動執行的腳本（`.githooks/pre-commit`） / Script git runs around an action |
| 載入未封裝項目 / Load unpacked | 開發人員模式從資料夾安裝擴充 / Installing from a folder in developer mode |
| i18n | 介面多語系（`_locales/` 與 `src/i18n.js`） / Internationalisation of the UI |

## 14. 版本、作者與授權 / Versioning, Author & License

每次推送到預設分支即為新版本，標題的 ver N = 人為 commit 數 / Every push to the default branch is a new version; ver N in the title counts human commits.

擴充本身的版本號是 `0.9.N`（N = GitHub commit 數），旁邊顯示 commit 短 hash（例如 `0.9.58 · b9a6344`），彈出視窗最下面與擴充卡片都看得到。 / The extension's own version is `0.9.N` (N = commit count) with a short hash (for example `0.9.58 · b9a6344`), shown in the popup and on the extension card.

- 作者 / Author: Chase Tseng · https://chase5ws.com · GitHub [@chase5ws](https://github.com/chase5ws)
- 專案 / Project: https://github.com/chase5ws/2026_OwOlook
- LinkedIn: https://www.linkedin.com/in/chase5ws/
- 問題與回報 / Questions and bug reports: support@chase5ws.com，或開 issue／PR / or open an issue or PR
- 授權 / License: MIT（見 [LICENSE](LICENSE)） / MIT (see [LICENSE](LICENSE))
