(() => {
  const t = window.OfficeI18n.t;
  const VARIANTS = [
    { id: "mac-1", os: "mac", hours: 1, label: t("macOS 更新 · 1 小時"), folder: t("會議紀錄") },
    { id: "mac-3", os: "mac", hours: 3, label: t("macOS 更新 · 3 小時"), folder: t("專案文件") },
    { id: "win-1", os: "win", hours: 1, label: t("Windows 更新 · 1 小時"), folder: t("報表") },
    { id: "win-3", os: "win", hours: 3, label: t("Windows 更新 · 3 小時"), folder: t("客戶往來") }
  ];
  let node = null;
  let timer = 0;

  const mk = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };

  let full = false;

  function hide() {
    clearInterval(timer);
    timer = 0;
    node?.remove();
    node = null;
    removeEventListener("keydown", onKey, true);
    removeEventListener("fullscreenchange", onFull);
    if (full && document.fullscreenElement === document.documentElement) document.exitFullscreen().catch(() => {});
    full = false;
  }

  function onFull() {
    if (!document.fullscreenElement) {
      full = false;
      hide();
    }
  }

  function onKey(e) {
    if (e.key !== "Escape") return;
    e.stopImmediatePropagation();
    e.preventDefault();
    hide();
  }

  function show(id) {
    const v = VARIANTS.find((x) => x.id === id);
    if (!v || !document.body) return;
    hide();
    let pct = v.os === "win" ? 12 : 8;
    node = mk("div", "ols-dg ols-dg-" + v.os);
    node.id = "ols-disguise";
    const fill = mk("div", "ols-dg-fill");
    let paint = () => {
      fill.style.width = pct + "%";
    };
    if (v.os === "mac") {
      const NS = "http://www.w3.org/2000/svg";
      const logo = document.createElementNS(NS, "svg");
      logo.setAttribute("viewBox", "0 0 100 120");
      logo.setAttribute("class", "ols-dg-logo");
      const shape = (tag, attrs) => {
        const n = document.createElementNS(NS, tag);
        for (const [k, val] of Object.entries(attrs)) n.setAttribute(k, val);
        logo.append(n);
      };
      shape("path", { d: "M50 34C44 28 34 24 24 28C8 34 2 52 6 72C10 94 24 114 38 114C44 114 47 110 50 110C53 110 56 114 62 114C76 114 90 94 94 72C98 52 92 34 76 28C66 24 56 28 50 34Z", fill: "#fffbea" });
      shape("circle", { cx: "98", cy: "56", r: "14", fill: "#000" });
      shape("path", { d: "M52 26C50 12 58 2 74 0C76 14 66 26 52 26Z", fill: "#fffbea" });
      node.append(logo);
      const bar = mk("div", "ols-dg-bar");
      bar.append(fill);
      node.append(bar);
    } else {
      const spin = mk("div", "ols-dg-spin");
      for (let i = 0; i < 5; i++) spin.append(mk("i"));
      const sub = mk("div", "ols-dg-sub");
      node.append(mk("div", "ols-dg-title", t("正在處理更新")), spin, sub, mk("div", "ols-dg-warn", t("請勿關閉電腦。這可能需要一段時間。")));
      paint = () => {
        sub.textContent = `${Math.floor(pct)}% ${t("完成")}`;
      };
    }
    paint();
    timer = setInterval(() => {
      pct = Math.min(99, pct + (100 / (v.hours * 3600)) * 5);
      paint();
    }, 5000);
    node.addEventListener("click", hide);
    document.body.append(node);
    addEventListener("keydown", onKey, true);
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().then(() => {
        full = true;
        addEventListener("fullscreenchange", onFull);
      }).catch(() => {});
    }
  }

  function buttons(el) {
    return VARIANTS.map((v) => el("button", { class: "ols-folder ols-dg-btn", onclick: () => show(v.id) }, [el("span", { class: "ols-folder-icon ols-fi-folder" }), el("span", { class: "ols-folder-name", text: v.folder }), el("span", { class: "ols-dg-tag ols-dg-tag-" + v.os, text: (v.os === "mac" ? "Mac" : "Win") + " " + v.hours + "h" })]));
  }

  window.OfficeDisguise = { VARIANTS, show, hide, buttons };
})();
