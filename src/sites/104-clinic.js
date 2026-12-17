(() => {
  if (location.hostname !== "resume-clinic.104.com.tw") return;
  const { register, setFolders, tameAccents, uncover } = window.OfficeSkin;
  let uncoverTimer = 0;

  function page() {
    const p = location.pathname;
    if (p.startsWith("/chat/")) return "chat";
    if (p.startsWith("/record/")) return "record";
    if (p.startsWith("/giver")) return "list";
    return "other";
  }

  function tabs() {
    return [...document.querySelectorAll("#recordList .tabMenu .nav-link")];
  }

  function clickTab(word) {
    const t = tabs().find((a) => a.textContent.includes(word));
    if (t) t.click();
    else location.href = "/giver";
  }

  function count(text) {
    const m = /\((\d+)\)/.exec(text || "");
    return m ? Number(m[1]) : 0;
  }

  function labelMessages() {
    const name = document.querySelector(".chatRiver-personalData .name")?.textContent.trim() || "寄件者";
    const subject = document.querySelector(".chatRiver-personalData .topic-tag")?.textContent.trim() || "";
    const head = document.querySelector(".chatRiver-head");
    if (head && head.dataset.olsSubject !== subject) head.dataset.olsSubject = subject || "(無主旨)";
    document.querySelectorAll(".chatMsg-msgBox").forEach((m) => {
      const from = m.classList.contains("bySelf") ? "我" : name;
      if (m.dataset.olsFrom !== from) m.dataset.olsFrom = from;
      const initial = from.slice(0, 1);
      if (m.dataset.olsInitial !== initial) m.dataset.olsInitial = initial;
    });
  }

  function attachButton() {
    document.querySelectorAll(".chatProgress-item").forEach((it) => {
      const av = it.querySelector(".chatProgress-avatar");
      const first = it.querySelector(".chatProgress-name")?.textContent.trim().slice(0, 1) || "";
      if (av && av.dataset.olsInitial !== first) av.dataset.olsInitial = first;
    });
    const fn = document.querySelector(".chatRiver-personalData .function-btn");
    if (!fn || !document.querySelector(".chatResume") || fn.querySelector(".ols-attach")) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ols-attach";
    b.textContent = "履歷.pdf";
    b.addEventListener("click", () => document.documentElement.classList.toggle("ols-show-resume"));
    fn.append(b);
  }

  function labelGivers() {
    document.querySelectorAll(".giverCard__avatar").forEach((a) => {
      const first = a.querySelector("span")?.textContent.trim().slice(0, 1) || "";
      if (a.dataset.olsInitial !== first) a.dataset.olsInitial = first;
    });
  }

  function labelRows() {
    document.querySelectorAll("#recordList .avatar .avatar-name").forEach((n) => {
      const first = n.querySelector("span")?.textContent.trim().slice(0, 1) || "";
      const box = n.closest(".avatar");
      if (box && box.dataset.olsInitial !== first) box.dataset.olsInitial = first;
    });
  }

  function refresh() {
    const pg = page();
    if (document.documentElement.dataset.olsPage !== pg) document.documentElement.dataset.olsPage = pg;
    const t = tabs();
    const active = t.find((a) => a.classList.contains("active"))?.textContent || "";
    const onList = pg === "list";
    const ongoing = t.find((a) => a.textContent.includes("進行中"));
    setFolders([
      {
        name: "收件匣",
        icon: "inbox",
        count: count(ongoing?.textContent),
        active: (onList && active.includes("進行中")) || pg === "chat",
        onrefresh: () => location.reload(),
        onclick: () => (onList ? (active.includes("進行中") ? null : clickTab("進行中")) : (location.href = "/giver?curTab=1&page=1"))
      },
      {
        name: "封存",
        icon: "archive",
        active: (onList && active.includes("已結束")) || pg === "record",
        onrefresh: () => location.reload(),
        onclick: () => (onList ? (active.includes("已結束") ? null : clickTab("已結束")) : (location.href = "/giver?curTab=0&page=1"))
      },
      {
        name: "已標幟",
        icon: "flag",
        active: onList && active.includes("回饋"),
        onrefresh: () => location.reload(),
        onclick: () => (onList ? (active.includes("回饋") ? null : clickTab("回饋")) : (location.href = "/giver"))
      },
      { name: "草稿", icon: "draft" },
      { name: "寄件備份", icon: "sent" },
      { name: "刪除的郵件", icon: "trash" }
    ]);
    if (pg === "chat" || pg === "record") {
      labelMessages();
      attachButton();
    }
    if (pg === "list") labelRows();
    labelGivers();
    tameAccents(document.getElementById("__nuxt") || document.body, { covers: pg === "chat" || pg === "record" });
    if (document.documentElement.classList.contains("ols-boot") && !uncoverTimer) {
      uncoverTimer = setTimeout(() => {
        uncoverTimer = 0;
        uncover();
      }, 500);
    }
  }

  register({
    refresh,
    onNew: () => document.querySelector(".chat-mainContent textarea")?.focus()
  });
})();
