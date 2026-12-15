(() => {
  const { register, setFolders, setTitle, el, icon } = window.MailSkin;

  function page() {
    const p = location.pathname;
    if (p.startsWith("/chat/")) return "chat";
    if (p.startsWith("/record/")) return "record";
    if (p.startsWith("/giver")) return "list";
    return "other";
  }

  const tabs = () => [...document.querySelectorAll("#recordList .tabMenu .nav-link")];

  function clickTab(word, fallback) {
    const t = tabs().find((a) => a.textContent.includes(word));
    if (t) t.click();
    else location.href = fallback;
  }

  function count(text) {
    const m = /\((\d+)\)/.exec(text || "");
    return m ? Number(m[1]) : 0;
  }

  function shortTime(text) {
    const m = /(\d{4})\/(\d{2})\/(\d{2})\s+(\d{2}):(\d{2})/.exec(text || "");
    if (!m) return "";
    const [, y, mo, d, h, mi] = m;
    const now = new Date();
    const same = now.getFullYear() === +y && now.getMonth() + 1 === +mo && now.getDate() === +d;
    if (same) return (+h < 12 ? "上午" : "下午") + ((+h % 12) || 12) + ":" + mi;
    if (now.getFullYear() === +y) return +mo + "月" + +d + "日";
    return y + "/" + +mo + "/" + +d;
  }

  function decorateRows() {
    document.querySelectorAll("#recordList > .contentBox .avatar").forEach((box) => {
      const name = box.querySelector(".avatar-name span")?.textContent.trim() || "";
      const times = [...box.querySelectorAll(".profile-checkTime p")].map((p) => p.textContent.trim());
      const date = shortTime(times[times.length - 1] || times[0]);
      if (box.dataset.mskDate !== date) box.dataset.mskDate = date;
      const tag = box.querySelector(".avatar-name .topic-tag");
      const snippet = times.join("，");
      if (tag && tag.dataset.mskSnippet !== snippet) tag.dataset.mskSnippet = snippet;
      if (box.dataset.mskName !== name) box.dataset.mskName = name;
      if (!box.dataset.mskBound) {
        box.dataset.mskBound = "1";
        box.addEventListener("click", (e) => {
          if (!document.documentElement.classList.contains("msk-on")) return;
          if (e.target.closest("a,button")) return;
          const open = [...box.querySelectorAll("a")].find((a) => /\/(chat|record)\//.test(a.getAttribute("href") || ""));
          open?.click();
        });
      }
    });
    const list = document.querySelector("#recordList");
    if (list && !document.getElementById("msk-toolbar")) {
      list.prepend(
        el("div", { id: "msk-toolbar" }, [
          el("span", { class: "msk-check" }),
          el("span", { class: "msk-caret" }),
          el("span", { class: "msk-round" }, [icon("refresh")]),
          el("span", { class: "msk-round" }, [icon("more")]),
          el("span", { id: "msk-range" })
        ])
      );
    }
    const n = document.querySelectorAll("#recordList > .contentBox .avatar").length;
    const range = document.getElementById("msk-range");
    const txt = n ? `第 1-${n} 列，共 ${n} 列` : "";
    if (range && range.textContent !== txt) range.textContent = txt;
  }

  function decorateMessages() {
    const name = document.querySelector(".chatRiver-personalData .name")?.textContent.trim() || "寄件者";
    const subject = document.querySelector(".chatRiver-personalData .topic-tag")?.textContent.trim() || "(無主旨)";
    const head = document.querySelector(".chatRiver-head");
    if (head && head.dataset.mskSubject !== subject) head.dataset.mskSubject = subject;
    document.querySelectorAll(".chatMsg-msgBox").forEach((m) => {
      const self = m.classList.contains("bySelf");
      const from = self ? "我" : name;
      const to = self ? "寄給 " + name : "寄給 我";
      if (m.dataset.mskFrom !== from) m.dataset.mskFrom = from;
      if (m.dataset.mskTo !== to) m.dataset.mskTo = to;
      const initial = from.slice(0, 1);
      if (m.dataset.mskInitial !== initial) m.dataset.mskInitial = initial;
      const content = m.querySelector(".chatMsg-content");
      if (content && content.dataset.mskFrom !== from) content.dataset.mskFrom = from;
      if (content && content.dataset.mskTo !== to) content.dataset.mskTo = to;
    });
  }

  function refresh() {
    const pg = page();
    if (document.documentElement.dataset.mskPage !== pg) document.documentElement.dataset.mskPage = pg;
    const t = tabs();
    const active = t.find((a) => a.classList.contains("active"))?.textContent || "";
    const onList = pg === "list";
    const unread = count(t.find((a) => a.textContent.includes("進行中"))?.textContent);
    if (unread) sessionStorage.setItem("msk-unread", String(unread));
    const shown = unread || Number(sessionStorage.getItem("msk-unread") || 0);
    setFolders([
      {
        name: "收件匣",
        icon: "inbox",
        count: shown,
        active: (onList && active.includes("進行中")) || pg === "chat",
        onclick: () => (onList ? clickTab("進行中", "/giver?curTab=1&page=1") : (location.href = "/giver?curTab=1&page=1"))
      },
      {
        name: "已加星號",
        icon: "star",
        active: onList && active.includes("回饋"),
        onclick: () => (onList ? clickTab("回饋", "/giver") : (location.href = "/giver"))
      },
      { name: "已延後", icon: "clock" },
      { name: "寄件備份", icon: "send" },
      { name: "草稿", icon: "draft" },
      {
        name: "所有郵件",
        icon: "mail",
        active: (onList && active.includes("已結束")) || pg === "record",
        onclick: () => (onList ? clickTab("已結束", "/giver?curTab=0&page=1") : (location.href = "/giver?curTab=0&page=1"))
      },
      { name: "垃圾桶", icon: "trash" }
    ]);
    if (pg === "chat" || pg === "record") {
      decorateMessages();
      const s = document.querySelector(".chatRiver-personalData .topic-tag")?.textContent.trim();
      setTitle((s ? s + " - " : "") + "郵件");
    } else {
      setTitle(shown ? `收件匣 (${shown}) - 郵件` : "收件匣 - 郵件");
    }
    if (onList) decorateRows();
  }

  register({
    refresh,
    onCompose: () => document.querySelector(".chat-mainContent textarea")?.focus()
  });
})();
