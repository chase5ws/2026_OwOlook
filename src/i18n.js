(() => {
  const DICT = {
    zh: {
      title: "收件匣 - 郵件",
      searchIn: "搜尋",
      refresh: "重新整理",
      fakeInbox: "假收件匣",
      cover: "偽裝畫面",
      showOriginal: "關閉外觀",
      website: "個人網站",
      project: "專案（GitHub）",
      covers: ["macOS 更新 · 1 小時", "macOS 更新 · 3 小時", "Windows 更新 · 1 小時", "Windows 更新 · 3 小時"],
      inbox: "收件匣",
      favorites: "我的最愛",
      focused: "焦點",
      search: "搜尋",
      newMail: "新郵件",
      tabs: ["檔案", "首頁", "檢視", "說明"],
      folders: ["收件匣", "草稿", "寄件備份", "刪除的郵件", "封存"],
      updating: "正在處理更新",
      done: "完成",
      keepOn: "請勿關閉電腦。這可能需要一段時間。",
      mails: [
        ["王經理", "Q4 預算檢討", "各部門請於週五前回覆預算調整建議。", "09:12", "附件是第四季預算表，請各部門確認金額後回覆，若有調整請附上說明。\n\n謝謝。"],
        ["行政部", "週會記錄 (12/14)", "會議記錄已上傳，請確認待辦事項。", "昨天", "本週會議記錄如下：\n1. 專案時程維持不變\n2. 下週三前完成測試報告\n3. 新進同仁訓練安排於下週四"],
        ["人資小組", "年度健康檢查報名", "請於本月底前完成線上報名。", "週一", "今年度健康檢查已開放報名，請於本月底前完成線上報名，逾期恕不受理。"],
        ["資訊室", "系統維護通知", "本週六 22:00 至 24:00 進行例行維護。", "週一", "維護期間內部系統將暫停服務，請提前儲存工作。"],
        ["財務部", "差旅費用報支提醒", "11 月份差旅單據請於 12/20 前送件。", "12/10", "請依公司規定檢附發票與行程說明，逾期將併入下月處理。"],
        ["採購組", "辦公用品叫貨", "新一輪叫貨清單，請確認需求數量。", "12/09", "附上叫貨清單，需要補充的品項請直接回覆。"]
      ]
    },
    en: {
      title: "Inbox - Mail",
      searchIn: "Search",
      refresh: "Refresh",
      fakeInbox: "Fake inbox",
      cover: "Cover screens",
      showOriginal: "Turn look off",
      website: "Personal website",
      project: "Project (GitHub)",
      covers: ["macOS update · 1 hour", "macOS update · 3 hours", "Windows update · 1 hour", "Windows update · 3 hours"],
      inbox: "Inbox",
      favorites: "Favorites",
      focused: "Focused",
      search: "Search",
      newMail: "New mail",
      tabs: ["File", "Home", "View", "Help"],
      folders: ["Inbox", "Drafts", "Sent", "Deleted", "Archive"],
      updating: "Working on updates",
      done: "complete",
      keepOn: "Don't turn off your computer. This might take a while.",
      mails: [
        ["Manager Wang", "Q4 budget review", "Please reply with budget adjustments by Friday.", "09:12", "Attached is the Q4 budget sheet. Please confirm the amounts and reply, with notes for any change.\n\nThanks."],
        ["Admin", "Weekly meeting notes (12/14)", "Notes are uploaded. Please check the action items.", "Yesterday", "This week's notes:\n1. Project schedule unchanged\n2. Test report due before next Wednesday\n3. New hire training on next Thursday"],
        ["HR team", "Annual health check sign-up", "Please sign up online before the end of the month.", "Mon", "Annual health check sign-up is open. Please register online before the end of the month."],
        ["IT desk", "System maintenance notice", "Routine maintenance Saturday 22:00 to 24:00.", "Mon", "Internal systems will be unavailable during maintenance. Please save your work beforehand."],
        ["Finance", "Travel expense reminder", "Submit November receipts by 12/20.", "12/10", "Please attach receipts and trip notes per policy. Late items move to next month."],
        ["Procurement", "Office supplies order", "New order list. Please confirm quantities.", "12/09", "The order list is attached. Reply with any items to add."]
      ]
    }
  };
  let lang = navigator.language.startsWith("zh") ? "zh" : "en";
  const set = (v) => {
    if (v === "zh" || v === "en") lang = v;
  };
  chrome.storage.local.get("lang", (v) => set(v.lang));
  chrome.storage.onChanged.addListener((c) => {
    if ("lang" in c) set(c.lang.newValue);
  });
  window.OfficeI18n = { get: () => DICT[lang], get lang() { return lang; } };
})();
