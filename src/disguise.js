(() => {
  const t = window.OfficeI18n.t;
  const VARIANTS = [
    { id: "mac-1", os: "mac", hours: 1, label: t("macOS 更新 · 1 小時") },
    { id: "mac-3", os: "mac", hours: 3, label: t("macOS 更新 · 3 小時") },
    { id: "win-1", os: "win", hours: 1, label: t("Windows 更新 · 1 小時") },
    { id: "win-3", os: "win", hours: 3, label: t("Windows 更新 · 3 小時") }
  ];
  let node = null;
  let timer = 0;

  const mk = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };

  function hide() {
    clearInterval(timer);
    timer = 0;
    node?.remove();
    node = null;
    removeEventListener("keydown", onKey, true);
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
      shape("path", { d: "M50 32C32 16 6 30 6 66C6 98 30 116 50 106C70 116 94 98 94 66C94 30 68 16 50 32Z", fill: "#fff" });
      shape("circle", { cx: "97", cy: "50", r: "15", fill: "#000" });
      shape("path", { d: "M52 24C52 10 62 2 77 2C77 16 67 24 52 24Z", fill: "#fff" });
      shape("path", { d: "M55 22C61 15 67 9 74 5M60 17L60.5 10M64.5 13L72 13.5M58 19.5L64 20", fill: "none", stroke: "#000", "stroke-width": "1.4", "stroke-linecap": "round" });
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
  }

  function buttons(el) {
    return VARIANTS.map((v) => el("button", { class: "ols-folder ols-dg-btn", title: t("點畫面或按 Esc 離開"), onclick: () => show(v.id) }, [el("span", { class: "ols-folder-icon ols-fi-" + (v.os === "mac" ? "archive" : "draft") }), el("span", { class: "ols-folder-name", text: v.label })]));
  }

  window.OfficeDisguise = { VARIANTS, show, hide, buttons };
})();
