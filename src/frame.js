(() => {
  const ROOT = document.documentElement;
  const TOP = 140;
  const SIDE = 268;
  const host = location.hostname;

  const SITES = {
    facebook: { search: "/search/top?q=", folders: [["動態", "Feed", "/"], ["社團", "Groups", "/groups/feed/"], ["朋友", "Friends", "/friends"], ["影片", "Videos", "/watch/"], ["通知", "Notifications", "/notifications/"], ["訊息", "Messages", "/messages/"], ["已儲存", "Saved", "/saved/"]] },
    instagram: { folders: [["首頁", "Home", "/"], ["探索", "Explore", "/explore/"], ["訊息", "Messages", "/direct/inbox/"]] },
    threads: { search: "/search?q=", folders: [["首頁", "Home", "/"], ["搜尋", "Search", "/search"], ["活動", "Activity", "/activity"]] },
    youtube: { search: "/results?search_query=", folders: [["首頁", "Home", "/"], ["訂閱內容", "Subscriptions", "/feed/subscriptions"], ["記錄", "History", "/feed/history"], ["稍後觀看", "Watch later", "/playlist?list=WL"]] },
    x: { search: "/search?q=", folders: [["首頁", "Home", "/home"], ["探索", "Explore", "/explore"], ["通知", "Notifications", "/notifications"], ["書籤", "Bookmarks", "/i/bookmarks"]] },
    reddit: { search: "/search/?q=", folders: [["首頁", "Home", "/"], ["熱門", "Popular", "/r/popular/"], ["全部", "All", "/r/all/"]] },
    bahamut: { folders: [["首頁", "Home", "https://www.gamer.com.tw/"], ["哈啦區", "Forums", "https://forum.gamer.com.tw/"]] },
    job104: { search: "https://www.104.com.tw/jobs/search/?keyword=", folders: [["職缺搜尋", "Jobs", "https://www.104.com.tw/jobs/search/"], ["已儲存", "Saved", "https://www.104.com.tw/jobs/main/save"]] },
    clinic: { folders: [["履歷診療室", "Resume Clinic", "/giver"]] }
  };
  const site = /facebook\.com$/.test(host) ? SITES.facebook : /instagram\.com$/.test(host) ? SITES.instagram : /threads\.(com|net)$/.test(host) ? SITES.threads : /youtube\.com$/.test(host) ? SITES.youtube : /(^|\.)(x|twitter)\.com$/.test(host) ? SITES.x : /reddit\.com$/.test(host) ? SITES.reddit : /gamer\.com\.tw$/.test(host) ? SITES.bahamut : host === "resume-clinic.104.com.tw" ? SITES.clinic : SITES.job104;

  let on = false;
  let fullscreen = false;
  let builtLang = "";
  const shifted = new Map();

  function el(tag, attrs, kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "text") e.textContent = v;
      else if (k === "onclick") e.addEventListener("click", v);
      else e.setAttribute(k, v);
    }
    for (const c of kids || []) e.append(c);
    return e;
  }

  function go(url) {
    location.assign(url);
  }

  function build() {
    for (const id of ["ols-header", "ols-ribbon", "ols-rail", "ols-folders"]) document.getElementById(id)?.remove();
    const L = window.OfficeI18n.get();
    const en = window.OfficeI18n.lang === "en";
    builtLang = window.OfficeI18n.lang;
    const header = el("div", { id: "ols-header" }, [el("div", { class: "ols-app", text: "OwOlook" })]);
    if (site.search) {
      const input = el("input", { class: "ols-search-input", type: "search", placeholder: L.searchIn, "aria-label": L.searchIn, autocomplete: "off" });
      input.addEventListener("keydown", (e) => {
        e.stopPropagation();
        if (e.key === "Enter" && input.value.trim()) go(site.search.startsWith("http") ? site.search + encodeURIComponent(input.value.trim()) : location.origin + site.search + encodeURIComponent(input.value.trim()));
      });
      header.append(el("div", { class: "ols-search" }, [input]));
    }
    const menu = el("div", { id: "ols-menu" }, [
      el("div", { class: "ols-menu-name", text: "Chase Tseng" }),
      el("a", { class: "ols-menu-item", href: "https://chase5ws.com", target: "_blank", rel: "noopener", text: L.website }),
      el("a", { class: "ols-menu-item", href: "https://github.com/chase5ws/2026_OwOlook", target: "_blank", rel: "noopener", text: L.project }),
      el("a", { class: "ols-menu-item", href: "https://www.linkedin.com/in/chase5ws/", target: "_blank", rel: "noopener", text: "LinkedIn" }),
      el("button", { class: "ols-menu-item", text: L.showOriginal, onclick: () => chrome.storage.local.set({ enabled: false }) })
    ]);
    const avatar = el("button", { class: "ols-avatar-me", title: "Chase Tseng", "aria-label": "Chase Tseng", onclick: (e) => {
      e.stopPropagation();
      menu.classList.toggle("open");
    } }, window.OfficeAuthorImg ? [el("img", { src: window.OfficeAuthorImg, alt: "" })] : []);
    header.append(el("div", { class: "ols-header-right" }, [avatar]), menu);

    const ribbon = el("div", { id: "ols-ribbon" }, [
      el("div", { class: "ols-tabs" }, L.tabs.map((t, i) => el("span", { class: "ols-tab" + (i === 1 ? " active" : ""), text: t }))),
      el("div", { class: "ols-toolbar" }, [
        el("button", { class: "ols-tb-new", text: L.newMail, onclick: () => go(site.folders[0][2]) }),
        el("button", { class: "ols-tb", text: L.refresh, onclick: () => location.reload() }),
        el("button", { class: "ols-tb", text: L.fakeInbox, onclick: () => window.OfficeBoss.toggle() })
      ])
    ]);
    const rail = el("div", { id: "ols-rail" }, ["mail active", "cal", "people", "todo"].map((c) => el("span", { class: "ols-rail-btn ols-rail-" + c })));
    const folders = el("nav", { id: "ols-folders" }, [
      el("div", { class: "ols-folder-group", text: L.favorites }),
      ...site.folders.map(([zh, e, url]) => el("button", { class: "ols-folder", onclick: () => go(url) }, [el("span", { class: "ols-folder-icon" }), el("span", { class: "ols-folder-name", text: en ? e : zh })])),
      el("div", { class: "ols-folder-group ols-folder-group-sp", text: L.cover }),
      ...["mac-1", "mac-3", "win-1", "win-3"].map((id, i) => el("button", { class: "ols-folder", onclick: () => window.OfficeDisguise.show(id) }, [el("span", { class: "ols-folder-icon" }), el("span", { class: "ols-folder-name", text: L.covers[i] })]))
    ]);
    ROOT.append(header, ribbon, rail, folders);
  }

  function set(e, props) {
    for (const [p, v] of Object.entries(props)) e.style.setProperty(p, v, "important");
    shifted.set(e, props);
  }

  function restoreShifts() {
    for (const e of shifted.keys()) {
      for (const p of ["top", "left", "width", "display"]) e.style.removeProperty(p);
    }
    shifted.clear();
  }

  const SEL = 'header,[role="banner"],nav,aside,[role="navigation"],[role="complementary"],[id*="header" i],[id*="masthead" i],[id*="topbar" i],[class*="header" i],[class*="topbar" i],[class*="sidebar" i],[id*="sidebar" i],[id*="guide" i]';

  function scan() {
    if (!on || fullscreen || document.hidden || !document.body) return;
    for (const [e, props] of shifted) {
      if (!e.isConnected) shifted.delete(e);
      else for (const [p, v] of Object.entries(props)) if (e.style.getPropertyValue(p) !== v) e.style.setProperty(p, v, "important");
    }
    let n = 0;
    for (const e of document.querySelectorAll(SEL)) {
      if (++n > 400) break;
      if (shifted.has(e) || e.closest("#ols-header,#ols-ribbon,#ols-rail,#ols-folders,#ols-boss,#ols-disguise")) continue;
      const cs = getComputedStyle(e);
      if (cs.position !== "fixed") continue;
      const r = e.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      if (r.top <= 2 && r.height <= 140 && r.width > innerWidth * 0.5) set(e, { top: (parseFloat(cs.top) || 0) + TOP + "px", left: SIDE + "px", width: "calc(100% - " + (SIDE + 8) + "px)" });
      else if (r.left <= 2 && r.height > innerHeight * 0.5 && r.width <= 360) set(e, { display: "none" });
    }
  }

  function sync() {
    if (!on) return;
    if (!document.documentElement) return;
    if (!document.getElementById("ols-header") || builtLang !== window.OfficeI18n.lang) build();
    scan();
  }

  addEventListener("click", () => document.getElementById("ols-menu")?.classList.remove("open"));
  document.addEventListener("fullscreenchange", () => {
    fullscreen = !!document.fullscreenElement;
    ROOT.classList.toggle("ols-fs", fullscreen);
    if (fullscreen) restoreShifts();
  });
  addEventListener("resize", () => {
    restoreShifts();
    scan();
  });
  setInterval(sync, 1500);

  window.OfficeFrame = {
    set(v) {
      on = !!v;
      ROOT.classList.toggle("ols-frame", on);
      if (on && document.body) sync();
      if (!on) {
        restoreShifts();
        for (const id of ["ols-header", "ols-ribbon", "ols-rail", "ols-folders"]) document.getElementById(id)?.remove();
      }
    },
    sync
  };
})();
