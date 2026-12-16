(() => {
  const ROOT = document.documentElement;
  const FAKE_TITLE = window.OfficeI18n.t("收件匣 - 郵件");
  const t = window.OfficeI18n.t;
  const FAVICON =
    "data:image/svg+xml," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#0f6cbd"/><path d="M7 10h18v12H7z" fill="#fff"/><path d="M7 10l9 7 9-7" fill="none" stroke="#0f6cbd" stroke-width="2"/></svg>'
    );

  const state = { on: false, realTitle: document.title, realIcons: null, site: null, ready: false };

  function el(tag, attrs = {}, children = []) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "text") e.textContent = v;
      else if (k === "onclick") e.addEventListener("click", v);
      else e.setAttribute(k, v);
    }
    for (const c of children) e.append(c);
    return e;
  }

  function buildShell() {
    const ids = ["ols-header", "ols-ribbon", "ols-rail", "ols-folders"];
    const have = ids.filter((id) => document.getElementById(id)).length;
    if (have === 4) return;
    for (const id of ids) document.getElementById(id)?.remove();
    const header = el("div", { id: "ols-header" }, [
      el("div", { class: "ols-waffle", "aria-hidden": "true" }, [el("span"), el("span"), el("span")]),
      el("div", { class: "ols-app", text: t("郵件") }),
      el("div", { class: "ols-search" }, [
        el("span", { class: "ols-search-icon" }),
        el("input", { class: "ols-search-input", type: "search", placeholder: t("搜尋收件匣"), "aria-label": t("搜尋收件匣"), autocomplete: "off" })
      ]),
      el("div", { class: "ols-header-right" }, [
        el("button", { class: "ols-more-btn", title: t("設定與更多"), text: "\u22ef", onclick: (e) => {
          e.stopPropagation();
          document.getElementById("ols-menu")?.classList.toggle("open");
        } }),
        el("button", { class: "ols-avatar-me", title: "Chase Tseng", "aria-label": "Chase Tseng", onclick: (e) => {
          e.stopPropagation();
          document.getElementById("ols-author-menu")?.classList.toggle("open");
        } }, window.OfficeAuthorImg ? [el("img", { src: window.OfficeAuthorImg, alt: "" })] : []),
        el("div", { id: "ols-author-menu" }, [
          el("div", { class: "ols-author-name", text: "Chase Tseng" }),
          el("a", { class: "ols-menu-item", href: "https://chase5ws.com", target: "_blank", rel: "noopener", text: t("個人網站") }),
          el("a", { class: "ols-menu-item", href: "https://github.com/chase5ws/2026_OwOlook", target: "_blank", rel: "noopener", text: t("專案（GitHub）") }),
          el("a", { class: "ols-menu-item", href: "https://github.com/chase5ws", target: "_blank", rel: "noopener", text: "GitHub" }),
          el("a", { class: "ols-menu-item", href: "https://www.linkedin.com/in/chase5ws/", target: "_blank", rel: "noopener", text: "LinkedIn" })
        ]),
        el("div", { id: "ols-menu" }, [
          el("button", { class: "ols-menu-item", text: t("顯示原網頁"), title: t("Alt+Shift+M 可再打開"), onclick: () => chrome.storage.local.set({ enabled: false }) })
        ])
      ])
    ]);
    const toolbar = el("div", { class: "ols-toolbar" });
    const tb = (text, onclick, title) => el("button", { class: "ols-tb", text: t(text), title: title ? t(title) : "", onclick });
    const send = (name) => () => document.dispatchEvent(new CustomEvent(name));
    const TOOLS = {
      檔案: () => [tb("顯示原網頁", () => chrome.storage.local.set({ enabled: false }), "Alt+Shift+M 可再打開"), tb("重新整理", () => location.reload())],
      首頁: () => [
        el("button", { class: "ols-tb-new", text: t("新郵件"), onclick: () => state.site?.onNew?.() }),
        tb("刪除", send("ols-delete"), "從清單移除所選項目（只在這個畫面）"),
        tb("全部標記為已讀", send("ols-markread")),
        tb("回覆", send("ols-reply")),
        tb("轉寄", send("ols-forward"))
      ],
      檢視: () => [
        tb("隱藏／顯示圖片", () => chrome.storage.local.get("dimImages", (v) => chrome.storage.local.set({ dimImages: v.dimImages !== true }))),
        tb("重新整理", () => location.reload())
      ],
      說明: () => [
        el("span", { class: "ols-tb-note", text: t("Esc：切換假收件匣　Alt+Shift+M：開關外觀　↑↓：上一封／下一封") })
      ]
    };
    const tabs = el("div", { class: "ols-tabs" });
    const pick = (w) => {
      for (const n of tabs.children) n.classList.toggle("active", n.dataset.tab === w);
      toolbar.replaceChildren(...TOOLS[w]());
    };
    for (const w of Object.keys(TOOLS)) {
      const tab = el("button", { class: "ols-tab", type: "button", text: t(w), onclick: () => pick(w) });
      tab.dataset.tab = w;
      tabs.append(tab);
    }
    pick("首頁");
    const ribbon = el("div", { id: "ols-ribbon" }, [tabs, toolbar]);
    const rail = el("div", { id: "ols-rail" }, [
      el("span", { class: "ols-rail-btn ols-rail-mail active" }),
      el("span", { class: "ols-rail-btn ols-rail-cal" }),
      el("span", { class: "ols-rail-btn ols-rail-people" }),
      el("span", { class: "ols-rail-btn ols-rail-todo" })
    ]);
    const folders = el("nav", { id: "ols-folders" }, [
      el("div", { class: "ols-folder-group", text: t("我的最愛") }),
      el("div", { id: "ols-folder-list" }),
      el("div", { class: "ols-folder-group ols-folder-group-sp", text: t("偽裝畫面") }),
      el("div", { id: "ols-disguise-list" }, window.OfficeDisguise ? window.OfficeDisguise.buttons(el) : [])
    ]);
    const q = header.querySelector(".ols-search-input");
    q.addEventListener("input", () => document.dispatchEvent(new CustomEvent("ols-search", { detail: q.value })));
    q.addEventListener("keydown", (e) => e.stopPropagation());
    document.body.prepend(header, ribbon, rail, folders);
  }

  addEventListener(
    "keydown",
    (e) => {
      if (!e.altKey || !e.shiftKey || e.ctrlKey || e.metaKey || e.code !== "KeyM") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      chrome.runtime.sendMessage({ type: "toggle-skin" }).catch(() => {});
    },
    true
  );

  document.addEventListener("click", () => {
    document.getElementById("ols-menu")?.classList.remove("open");
    document.getElementById("ols-author-menu")?.classList.remove("open");
  });

  function setFolders(items) {
    const list = document.getElementById("ols-folder-list");
    if (!list) return;
    const sig = JSON.stringify(items.map((f) => [f.name, f.count, f.active, f.icon, !!f.onrefresh, !!f.sub]));
    if (list.dataset.sig === sig) return;
    list.dataset.sig = sig;
    list.replaceChildren(
      ...items.map((f) =>
        el("button", { class: "ols-folder" + (f.sub ? " ols-sub" : "") + (f.active ? " active" : ""), title: f.sub ? f.name : "", onclick: f.onclick }, [
          el("span", { class: "ols-folder-icon ols-fi-" + (f.icon || "folder") }),
          el("span", { class: "ols-folder-name", text: t(f.name) }),
          f.active && f.onrefresh
            ? el("span", {
                class: "ols-folder-refresh",
                role: "button",
                title: t("重新整理"),
                text: "\u21bb",
                onclick: (ev) => {
                  ev.stopPropagation();
                  f.onrefresh();
                }
              })
            : el("span"),
          f.count ? el("span", { class: "ols-folder-count", text: String(f.count) }) : el("span")
        ])
      )
    );
  }

  function keepTitle() {
    if (!state.on) return;
    if (document.title !== FAKE_TITLE) {
      state.realTitle = document.title;
      document.title = FAKE_TITLE;
    }
  }

  let titleWatch = null;
  function watchTitle() {
    const t = document.querySelector("head > title");
    if (!t || titleWatch?.node === t) return;
    titleWatch?.mo.disconnect();
    let wait = 0;
    const mo = new MutationObserver(() => {
      if (wait) return;
      wait = setTimeout(() => {
        wait = 0;
        if (state.on) keepTitle();
      }, 500);
    });
    mo.observe(t, { childList: true, characterData: true, subtree: true });
    titleWatch = { node: t, mo };
  }

  function swapIcon(on) {
    const head = document.head;
    if (!head) return;
    if (on) {
      const found = [...document.querySelectorAll('link[rel*="icon" i], link[rel="mask-icon"]')].filter((l) => l.id !== "ols-favicon");
      if (!state.realIcons) state.realIcons = [];
      for (const l of found) {
        state.realIcons.push(l);
        l.remove();
      }
      if (!document.getElementById("ols-favicon")) {
        head.append(el("link", { id: "ols-favicon", rel: "icon", href: FAVICON }));
      }
    } else {
      document.getElementById("ols-favicon")?.remove();
      (state.realIcons || []).forEach((l) => head.append(l));
      state.realIcons = null;
    }
  }

  const COVER_MS = 10000;

  function uncover() {
    clearTimeout(window.__olsBootTimer);
    window.__olsBootTimer = 0;
    ROOT.classList.remove("ols-boot");
  }

  let holdCover = false;

  function cover() {
    if (!state.on || holdCover) return;
    ROOT.classList.add("ols-on", "ols-boot");
    clearTimeout(window.__olsBootTimer);
    window.__olsBootTimer = setTimeout(uncover, COVER_MS);
  }

  function remember(on) {
    try {
      localStorage.setItem("ols-on", on ? "1" : "0");
    } catch {}
  }

  function apply() {
    if (!state.ready) return;
    ROOT.classList.toggle("ols-on", state.on);
    remember(state.on);
    if (!state.on) uncover();
    if (!document.body) return;
    if (state.on) {
      if (state.site?.frame !== false) buildShell();
      keepTitle();
      watchTitle();
      swapIcon(true);
      state.site?.refresh?.();
    } else {
      if (document.title === FAKE_TITLE) document.title = state.realTitle;
      swapIcon(false);
      state.site?.restore?.();
    }
  }


  const ACCENT = { strong: "#0f6cbd", soft: "#e8f1fb", line: "#c7e0f4" };
  const seen = new WeakMap();
  const rules = new Map();
  let lastTame = 0;
  let accId = 0;
  let tameTimer = 0;

  let HUES = [[8, 50]];
  function orange(c) {
    const m = c && c.match(/[\d.]+/g);
    if (!m) return null;
    const [r, g, b, a = 1] = m.map(Number);
    if (a < 0.2) return null;
    const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255, d = mx - mn;
    if (d < 0.02) return null;
    const l = (mx + mn) / 2;
    if (d / (1 - Math.abs(2 * l - 1)) < 0.4) return null;
    let h = mx === r / 255 ? ((g - b) / 255 / d) % 6 : mx === g / 255 ? (b - r) / 255 / d + 2 : (r - g) / 255 / d + 4;
    h = (h * 60 + 360) % 360;
    if (!HUES.some(([a, b]) => h >= a && h <= b)) return null;
    return l > 0.85 ? "soft" : "strong";
  }

  function keyFor(e) {
    const cls = [...e.classList].filter((c) => !c.startsWith("ols-")).slice(0, 6);
    if (!cls.length) {
      e.dataset.olsAcc = e.dataset.olsAcc || String(++accId);
      return `[data-ols-acc="${e.dataset.olsAcc}"]`;
    }
    return e.localName + cls.map((c) => "." + CSS.escape(c)).join("");
  }

  function tameAccents(scope, opts = {}) {
    const now = performance.now();
    if (!scope) return;
    if (opts.hues) HUES = opts.hues;
    if (now - lastTame < 800) {
      clearTimeout(tameTimer);
      tameTimer = setTimeout(() => state.on && tameAccents(scope, opts), 850);
      return;
    }
    lastTame = now;
    let added = false;
    for (const e of scope.querySelectorAll("*")) {
      if ((e.getAttribute("id") || "").startsWith("ols-") || e.closest("#ols-header,#ols-rail,#ols-folders,#ols-inbox")) continue;
      const sig = e.className && e.className.baseVal === undefined ? e.className : "";
      if (seen.get(e) === sig) continue;
      seen.set(e, sig);
      const cs = getComputedStyle(e);
      const props = [];
      const bg = orange(cs.backgroundColor);
      if (opts.textOnly) {
        if (orange(cs.color)) props.push(`color:${ACCENT.strong}!important`);
      } else if (bg === "strong") props.push(`background-color:${ACCENT.strong}!important`, "color:#fff!important");
      else if (bg === "soft") props.push(`background-color:${ACCENT.soft}!important`);
      if (!opts.textOnly && bg !== "strong" && orange(cs.color)) props.push(`color:${ACCENT.strong}!important`);
      const bd = orange(cs.borderTopColor) || orange(cs.borderLeftColor) || orange(cs.borderBottomColor);
      if (bd) props.push(`border-color:${bd === "soft" ? ACCENT.line : ACCENT.strong}!important`);
      if (orange(cs.fill)) props.push(`fill:${ACCENT.strong}!important`);
      if (opts.covers && cs.backgroundImage.includes("url(")) {
        const r = e.getBoundingClientRect();
        if (r.width > 250 && r.height > 60 && !cs.borderRadius.includes("50%")) props.push("background-image:none!important", "background-color:#f3f2f1!important");
      }
      if (!props.length) continue;
      const key = keyFor(e);
      const prev = rules.get(key) || "";
      const merged = [...new Set([...prev.split(";").filter(Boolean), ...props])].join(";");
      if (merged !== prev) {
        rules.set(key, merged);
        added = true;
      }
    }
    if (!added) return;
    let style = document.getElementById("ols-accents");
    if (!style) {
      style = el("style", { id: "ols-accents" });
      (document.head || document.documentElement).append(style);
    }
    style.textContent = [...rules].map(([k, v]) => `html.ols-on ${k}{${v}}`).join("\n");
  }

  window.OfficeSkin = {
    register(site) {
      state.site = site;
      if (document.body) apply();
    },
    setFolders,
    cover,
    hold: (v) => {
      holdCover = !!v;
    },
    uncover,
    isOn: () => state.on,
    tameAccents,
    el
  };

  chrome.storage.local.get("enabled", (v) => {
    state.on = v.enabled !== false;
    state.ready = true;
    apply();
  });
  chrome.storage.onChanged.addListener((changes) => {
    if (!("enabled" in changes)) return;
    state.on = changes.enabled.newValue !== false;
    apply();
  });

  let navUrl = location.href.split("#")[0];
  function onNav() {
    const u = location.href.split("#")[0];
    if (u === navUrl) return;
    navUrl = u;
    cover();
  }
  addEventListener("popstate", onNav);
  try {
    navigation.addEventListener("currententrychange", onNav);
  } catch {}
  setInterval(onNav, 150);

  let rootTimer = 0;
  new MutationObserver(() => {
    if (rootTimer) return;
    rootTimer = setTimeout(() => {
      rootTimer = 0;
      if (state.on && !ROOT.classList.contains("ols-on")) apply();
    }, 200);
  }).observe(ROOT, { attributes: true, attributeFilter: ["class"] });

  let queued = false;
  const observer = new MutationObserver(() => {
    if (queued) return;
    queued = true;
    setTimeout(() => {
      queued = false;
      if (state.on) apply();
    }, 300);
  });
  const start = () => {
    apply();
    observer.observe(document.documentElement, { childList: true, subtree: true });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
