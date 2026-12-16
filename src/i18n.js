(() => {
  const KEY = "ols-lang";
  const EN = {
    "收件匣 - 郵件": "Inbox - Mail",
    "搜尋收件匣": "Search inbox",
    "設定與更多": "Settings and more",
    "顯示原網頁": "Show original page",
    "Alt+Shift+M 可再打開": "Press Alt+Shift+M to turn it back on",
    "檔案": "File",
    "首頁": "Home",
    "檢視": "View",
    "說明": "Help",
    "新郵件": "New mail",
    "刪除": "Delete",
    "從清單移除所選項目（只在這個畫面）": "Remove the selected item from the list (this view only)",
    "全部標記為已讀": "Mark all as read",
    "新增郵件": "New mail",
    "郵件": "Mail",
    "回覆": "Reply",
    "全部回覆": "Reply all",
    "轉寄": "Forward",
    "傳送": "Send",
    "捨棄": "Discard",
    "收件者：": "To: ",
    "主旨：": "Subject: ",
    "；其他收件者": "; others",
    "已傳送": "Sent",
    "已轉寄": "Forwarded",
    "已開啟原文": "Opened the original",
    "複製內容並開啟原文，貼上即可回覆": "Copies your text and opens the original so you can paste it",
    "已複製回覆內容，在原文貼上即可送出": "Reply copied. Paste it in the original to send",
    "已複製連結，可貼到任何地方轉寄": "Link copied. Paste it anywhere to forward",
    "隱藏／顯示圖片": "Hide / show images",
    "Esc：切換假收件匣　Alt+Shift+M：開關外觀　↑↓：上一封／下一封": "Esc: cover inbox   Alt+Shift+M: skin on/off   ↑↓: previous / next",
    "我的最愛": "Favorites",
    "偽裝畫面": "Cover screens",
    "資料夾": "Folders",
    "全螢幕": "Full screen",
    "會議紀錄": "Meeting notes",
    "專案文件": "Project files",
    "報表": "Reports",
    "客戶往來": "Clients",
    "重新整理": "Refresh",
    "點畫面或按 Esc 離開": "Click the screen or press Esc to leave",
    "收件匣": "Inbox",
    "訂閱內容": "Subscriptions",
    "已讀": "Read",
    "稍後閱讀": "Watch later",
    "動態": "Feed",
    "社團": "Groups",
    "朋友": "Friends",
    "影片": "Videos",
    "通知": "Notifications",
    "訊息": "Messages",
    "已儲存": "Saved",
    "探索": "Explore",
    "搜尋": "Search",
    "活動": "Activity",
    "應徵紀錄": "Applications",
    "書籤": "Bookmarks",
    "熱門": "Popular",
    "全部": "All",
    "搜尋結果": "Search results",
    "購物車": "Cart",
    "訂單": "Orders",
    "哈啦區": "Forums",
    "收藏": "Starred",
    "封存": "Archive",
    "已標幟": "Flagged",
    "草稿": "Drafts",
    "寄件備份": "Sent",
    "刪除的郵件": "Deleted",
    "焦點": "Focused",
    "正在同步收件匣…": "Syncing inbox…",
    "選取要讀取的項目": "Select an item to read",
    "(未知寄件者)": "(Unknown sender)",
    "(無主旨)": "(No subject)",
    "取消收藏": "Remove from saved",
    "點一下播放": "Click to play",
    "個人網站": "Personal website",
    "專案（GitHub）": "Project (GitHub)",
    "查看留言": "View comments",
    "留言": "Comments",
    "載入留言中…": "Loading comments…",
    "無法載入留言": "Could not load comments",
    "沒有留言": "No comments",
    "開啟聲音": "Turn sound on",
    "在新分頁開啟": "Open in new tab",
    "還沒有收藏。讀信時按右上角的 ☆ 就會收進這裡。": "Nothing saved yet. Press ☆ while reading.",
    "macOS 更新 · 1 小時": "macOS update · 1 hour",
    "macOS 更新 · 3 小時": "macOS update · 3 hours",
    "Windows 更新 · 1 小時": "Windows update · 1 hour",
    "Windows 更新 · 3 小時": "Windows update · 3 hours",
    "正在處理更新": "Working on updates",
    "完成": "complete",
    "請勿關閉電腦。這可能需要一段時間。": "Don't turn off your computer. This might take a while."
  };
  let lang = null;
  try {
    lang = localStorage.getItem(KEY);
  } catch {}
  if (lang !== "zh" && lang !== "en") lang = navigator.language.startsWith("zh") ? "zh" : "en";
  const t = (s) => (lang === "en" && EN[s]) || s;

  function sync(v) {
    const next = v === "zh" || v === "en" ? v : navigator.language.startsWith("zh") ? "zh" : "en";
    try {
      localStorage.setItem(KEY, next);
    } catch {}
    if (next !== lang) location.reload();
  }
  chrome.storage.local.get("lang", (v) => sync(v.lang));
  chrome.storage.onChanged.addListener((c) => {
    if ("lang" in c) sync(c.lang.newValue);
  });

  window.OfficeI18n = { t, get lang() { return lang; } };
})();
