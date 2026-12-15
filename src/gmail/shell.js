(() => {
  const ROOT = document.documentElement;
  const FAVICON =
    "data:image/svg+xml," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M3 9v15a2 2 0 0 0 2 2h4V14l7 5 7-5v12h4a2 2 0 0 0 2-2V9l-3-2-10 7L6 7z" fill="#ea4335"/><path d="M3 9l6 5v12H5a2 2 0 0 1-2-2z" fill="#4285f4"/><path d="M29 9l-6 5v12h4a2 2 0 0 0 2-2z" fill="#34a853"/><path d="M23 14l6-5-3-2-3 2z" fill="#fbbc04"/></svg>'
    );

  const state = { on: true, realTitle: document.title, realIcons: null, site: null, title: "收件匣 - 郵件" };

  function el(tag, attrs = {}, children = []) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "text") e.textContent = v;
      else if (k === "onclick") {
        if (v) e.addEventListener("click", v);
      } else e.setAttribute(k, v);
    }
    for (const c of children) e.append(c);
    return e;
  }

  const icon = (name) => el("span", { class: "msk-i msk-i-" + name, "aria-hidden": "true" });

  function buildShell() {
    if (document.getElementById("msk-header")) return;
    const header = el("div", { id: "msk-header" }, [
      el("span", { class: "msk-round" }, [icon("menu")]),
      el("div", { class: "msk-logo" }, [el("span", { class: "msk-logo-mark" }), el("span", { text: "Mail" })]),
      el("div", { class: "msk-search" }, [icon("search"), el("span", { text: "搜尋郵件" }), el("span", { class: "msk-search-end" }, [icon("tune")])]),
      el("div", { class: "msk-header-right" }, [
        el("span", { class: "msk-status" }, [el("span", { class: "msk-dot" }), el("span", { text: "線上" })]),
        el("span", { class: "msk-round" }, [icon("help")]),
        el("span", { class: "msk-round" }, [icon("gear")]),
        el("span", { class: "msk-round" }, [icon("apps")]),
        el("span", { class: "msk-me" })
      ])
    ]);
    const nav = el("nav", { id: "msk-nav" }, [
      el("button", { class: "msk-compose", onclick: () => state.site?.onCompose?.() }, [icon("pen"), el("span", { text: "撰寫" })]),
      el("div", { id: "msk-folder-list" }),
      el("div", { class: "msk-labels" }, [el("span", { text: "標籤" }), el("span", { class: "msk-plus", text: "+" })])
    ]);
    document.body.prepend(header, nav);
  }

  function setFolders(items) {
    const list = document.getElementById("msk-folder-list");
    if (!list) return;
    const sig = JSON.stringify(items.map((f) => [f.name, f.count, f.active, f.icon]));
    if (list.dataset.sig === sig) return;
    list.dataset.sig = sig;
    list.replaceChildren(
      ...items.map((f) =>
        el("button", { class: "msk-folder" + (f.active ? " active" : "") + (f.count ? " unread" : ""), onclick: f.onclick }, [
          icon(f.icon || "folder"),
          el("span", { class: "msk-folder-name", text: f.name }),
          el("span", { class: "msk-folder-count", text: f.count ? String(f.count) : "" })
        ])
      )
    );
  }

  function setTitle(t) {
    state.title = t;
    keepTitle();
  }

  function keepTitle() {
    if (!state.on) return;
    if (document.title !== state.title) {
      if (!document.title.endsWith(" - 郵件")) state.realTitle = document.title;
      document.title = state.title;
    }
  }

  function swapIcon(on) {
    const head = document.head;
    if (!head) return;
    if (on) {
      const others = [...head.querySelectorAll('link[rel~="icon"]:not(#msk-favicon)')];
      if (others.length) {
        state.realIcons = [...(state.realIcons || []), ...others];
        others.forEach((l) => l.remove());
      }
      if (!document.getElementById("msk-favicon")) {
        head.append(el("link", { id: "msk-favicon", rel: "icon", href: FAVICON }));
      }
    } else {
      document.getElementById("msk-favicon")?.remove();
      (state.realIcons || []).forEach((l) => head.append(l));
      state.realIcons = null;
    }
  }

  function apply() {
    ROOT.classList.toggle("msk-on", state.on);
    if (!document.body) return;
    if (state.on) {
      buildShell();
      state.site?.refresh?.();
      keepTitle();
      swapIcon(true);
    } else {
      if (document.title === state.title) document.title = state.realTitle;
      swapIcon(false);
    }
  }

  window.MailSkin = {
    register(site) {
      state.site = site;
      if (document.body) apply();
    },
    setFolders,
    setTitle,
    isOn: () => state.on,
    el,
    icon
  };

  const MINE = "gmail";
  const pref = {};
  const wanted = () => pref.enabled !== false && (pref.theme || "gmail") === MINE;
  ROOT.classList.toggle("msk-on", MINE === "gmail");
  chrome.storage.local.get(["enabled", "theme"], (v) => {
    Object.assign(pref, v);
    state.on = wanted();
    apply();
  });
  chrome.storage.onChanged.addListener((changes) => {
    if (!("enabled" in changes) && !("theme" in changes)) return;
    for (const k in changes) pref[k] = changes[k].newValue;
    const on = wanted();
    if (on === state.on) return;
    state.on = on;
    if (on) setTimeout(apply, 50);
    else apply();
  });

  let queued = false;
  const observer = new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      if (state.on) apply();
    });
  });
  const start = () => {
    apply();
    observer.observe(document.documentElement, { childList: true, subtree: true });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
