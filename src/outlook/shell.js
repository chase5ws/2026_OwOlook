(() => {
  const ROOT = document.documentElement;
  const FAKE_TITLE = "收件匣 - 郵件";
  const FAVICON =
    "data:image/svg+xml," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#0f6cbd"/><path d="M7 10h18v12H7z" fill="#fff"/><path d="M7 10l9 7 9-7" fill="none" stroke="#0f6cbd" stroke-width="2"/></svg>'
    );

  const state = { on: false, realTitle: document.title, realIcons: null, site: null };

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
    if (document.getElementById("ols-header")) return;
    const header = el("div", { id: "ols-header" }, [
      el("div", { class: "ols-waffle", "aria-hidden": "true" }, [el("span"), el("span"), el("span")]),
      el("div", { class: "ols-app", text: "郵件" }),
      el("div", { class: "ols-search" }, [el("span", { class: "ols-search-icon" }), el("span", { text: "搜尋" })]),
      el("div", { class: "ols-header-right" }, [
        el("span", { class: "ols-hicon", title: "會議" }),
        el("span", { class: "ols-hicon", title: "設定" }),
        el("span", { class: "ols-me", text: "Me" })
      ])
    ]);
    const rail = el("div", { id: "ols-rail" }, [
      el("span", { class: "ols-rail-btn ols-rail-mail active" }),
      el("span", { class: "ols-rail-btn ols-rail-cal" }),
      el("span", { class: "ols-rail-btn ols-rail-people" }),
      el("span", { class: "ols-rail-btn ols-rail-todo" })
    ]);
    const folders = el("nav", { id: "ols-folders" }, [
      el("button", { class: "ols-new", text: "新增郵件", onclick: () => state.site?.onNew?.() }),
      el("div", { class: "ols-folder-group", text: "我的最愛" }),
      el("div", { id: "ols-folder-list" })
    ]);
    document.body.prepend(header, rail, folders);
  }

  function setFolders(items) {
    const list = document.getElementById("ols-folder-list");
    if (!list) return;
    const sig = JSON.stringify(items.map((f) => [f.name, f.count, f.active, f.icon]));
    if (list.dataset.sig === sig) return;
    list.dataset.sig = sig;
    list.replaceChildren(
      ...items.map((f) =>
        el("button", { class: "ols-folder" + (f.active ? " active" : ""), onclick: f.onclick }, [
          el("span", { class: "ols-folder-icon ols-fi-" + (f.icon || "folder") }),
          el("span", { class: "ols-folder-name", text: f.name }),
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

  function swapIcon(on) {
    const head = document.head;
    if (!head) return;
    if (on) {
      if (!state.realIcons) state.realIcons = [...head.querySelectorAll('link[rel~="icon"]')];
      state.realIcons.forEach((l) => l.remove());
      if (!document.getElementById("ols-favicon")) {
        head.append(el("link", { id: "ols-favicon", rel: "icon", href: FAVICON }));
      }
    } else {
      document.getElementById("ols-favicon")?.remove();
      (state.realIcons || []).forEach((l) => head.append(l));
      state.realIcons = null;
    }
  }

  function apply() {
    ROOT.classList.toggle("ols-on", state.on);
    if (!document.body) return;
    if (state.on) {
      buildShell();
      keepTitle();
      swapIcon(true);
      state.site?.refresh?.();
    } else {
      if (document.title === FAKE_TITLE) document.title = state.realTitle;
      swapIcon(false);
    }
  }

  window.OfficeSkin = {
    register(site) {
      state.site = site;
      if (document.body) apply();
    },
    setFolders,
    isOn: () => state.on,
    el
  };

  const MINE = "outlook";
  const pref = {};
  const wanted = () => pref.enabled !== false && (pref.theme || "gmail") === MINE;
  ROOT.classList.toggle("ols-on", MINE === "gmail");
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
