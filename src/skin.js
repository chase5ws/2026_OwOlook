(() => {
  const ROOT = document.documentElement;
  const FAVICON =
    "data:image/svg+xml," +
    encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#0f6cbd"/><path d="M7 10h18v12H7z" fill="#fff"/><path d="M7 10l9 7 9-7" fill="none" stroke="#0f6cbd" stroke-width="2"/></svg>');
  const state = { on: true, k: 0.7, realTitle: document.title, icons: [] };

  function remember() {
    try {
      localStorage.setItem("ols-on", state.on ? "1" : "0");
      localStorage.setItem("ols-k", String(state.k));
    } catch {}
  }

  function icons() {
    const head = document.head;
    if (!head) return;
    if (!state.on) {
      document.getElementById("ols-favicon")?.remove();
      for (const l of state.icons) head.append(l);
      state.icons = [];
      return;
    }
    for (const l of document.querySelectorAll('link[rel*="icon" i], link[rel="mask-icon"]')) {
      if (l.id === "ols-favicon") continue;
      state.icons.push(l);
      l.remove();
    }
    if (!document.getElementById("ols-favicon")) {
      const l = document.createElement("link");
      l.id = "ols-favicon";
      l.rel = "icon";
      l.href = FAVICON;
      head.append(l);
    }
  }

  function title() {
    const fake = window.OfficeI18n.get().title;
    if (state.on) {
      if (document.title !== fake) {
        state.realTitle = document.title;
        document.title = fake;
      }
    } else if (state.realTitle && document.title === fake) {
      document.title = state.realTitle;
    }
  }

  function apply() {
    ROOT.classList.toggle("ols-on", state.on);
    window.OfficeFrame.set(state.on);
    ROOT.style.setProperty("--ols-k", String(state.k));
    remember();
    if (!state.on) window.OfficeBoss?.off();
    title();
    icons();
  }

  chrome.storage.local.get(["enabled", "strength"], (v) => {
    state.on = v.enabled !== false;
    state.k = (typeof v.strength === "number" ? v.strength : 70) / 100;
    apply();
  });
  chrome.storage.onChanged.addListener((c) => {
    if ("enabled" in c) state.on = c.enabled.newValue !== false;
    if ("strength" in c) state.k = (typeof c.strength.newValue === "number" ? c.strength.newValue : 70) / 100;
    apply();
  });

  chrome.runtime.onMessage.addListener((m) => {
    if (!state.on || !m) return;
    if (m.ols === "disguise") window.OfficeDisguise.show(m.id);
    if (m.ols === "boss") window.OfficeBoss.toggle();
  });

  addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "Escape" || e.isComposing || !state.on || window.OfficeDisguise.active()) return;
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      window.OfficeBoss.toggle();
    },
    true
  );

  setInterval(() => {
    if (document.hidden) return;
    title();
    icons();
  }, 1000);
})();
