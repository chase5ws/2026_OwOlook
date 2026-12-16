(() => {
  const VARIANTS = [
    { id: "mac-1", os: "mac", hours: 1, label: "macOS 更新 · 1 小時" },
    { id: "mac-3", os: "mac", hours: 3, label: "macOS 更新 · 3 小時" },
    { id: "win-1", os: "win", hours: 1, label: "Windows 更新 · 1 小時" },
    { id: "win-3", os: "win", hours: 3, label: "Windows 更新 · 3 小時" }
  ];
  let node = null;
  let timer = 0;

  const mk = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };

  function remaining(v, pct) {
    const mins = Math.max(1, Math.round(v.hours * 60 * (1 - pct / 100)));
    return mins >= 60 ? `約 ${Math.floor(mins / 60)} 小時 ${mins % 60} 分鐘` : `約 ${mins} 分鐘`;
  }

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
    const title = mk("div", "ols-dg-title", v.os === "mac" ? "正在安裝 macOS 更新" : "正在處理更新");
    const sub = mk("div", "ols-dg-sub");
    const spin = mk("div", v.os === "mac" ? "ols-dg-bar" : "ols-dg-spin");
    const fill = mk("div", "ols-dg-fill");
    if (v.os === "mac") spin.append(fill);
    else for (let i = 0; i < 5; i++) spin.append(mk("i"));
    const warn = mk("div", "ols-dg-warn", v.os === "mac" ? "請勿關閉電腦或蓋上螢幕。" : "請勿關閉電腦。這可能需要一段時間。");
    if (v.os === "mac") node.append(spin, sub);
    else node.append(title, spin, sub, warn);
    const paint = () => {
      fill.style.width = pct + "%";
      sub.textContent = v.os === "mac" ? `剩餘${remaining(v, pct).replace("約 ", "約")}` : `${Math.floor(pct)}% 完成`;
    };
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
    return VARIANTS.map((v) => el("button", { class: "ols-folder ols-dg-btn", title: "點畫面或按 Esc 離開", onclick: () => show(v.id) }, [el("span", { class: "ols-folder-icon ols-fi-" + (v.os === "mac" ? "archive" : "draft") }), el("span", { class: "ols-folder-name", text: v.label })]));
  }

  window.OfficeDisguise = { VARIANTS, show, hide, buttons };
})();
