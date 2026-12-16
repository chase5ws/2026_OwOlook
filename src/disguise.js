(() => {
  const VARIANTS = {
    "mac-1": { os: "mac", hours: 1 },
    "mac-3": { os: "mac", hours: 3 },
    "win-1": { os: "win", hours: 1 },
    "win-3": { os: "win", hours: 3 }
  };
  const ROOT = document.documentElement;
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
    ROOT.classList.remove("ols-cover");
    removeEventListener("keydown", onKey, true);
  }

  function onKey(e) {
    if (e.key !== "Escape") return;
    e.stopImmediatePropagation();
    e.preventDefault();
    hide();
  }

  function show(id) {
    const v = VARIANTS[id];
    if (!v || !document.body) return;
    hide();
    const L = window.OfficeI18n.get();
    let pct = v.os === "win" ? 12 : 8;
    node = mk("div", "ols-dg ols-dg-" + v.os);
    node.id = "ols-disguise";
    let paint = () => {};
    if (v.os === "mac") {
      const NS = "http://www.w3.org/2000/svg";
      const logo = document.createElementNS(NS, "svg");
      logo.setAttribute("viewBox", "0 0 100 120");
      logo.setAttribute("class", "ols-dg-logo");
      for (const d of ["M50 32C32 16 6 30 6 66C6 98 30 116 50 106C70 116 94 98 94 66C94 30 68 16 50 32Z", "M52 24C52 10 62 2 76 2C76 16 66 24 52 24Z"]) {
        const path = document.createElementNS(NS, "path");
        path.setAttribute("d", d);
        path.setAttribute("fill", "#fff");
        logo.append(path);
      }
      node.append(logo);
      const bar = mk("div", "ols-dg-bar");
      const fill = mk("div", "ols-dg-fill");
      bar.append(fill);
      node.append(bar);
      paint = () => {
        fill.style.width = pct + "%";
      };
    } else {
      const spin = mk("div", "ols-dg-spin");
      for (let i = 0; i < 5; i++) spin.append(mk("i"));
      const sub = mk("div", "ols-dg-sub");
      node.append(mk("div", "ols-dg-title", L.updating), spin, sub, mk("div", "ols-dg-warn", L.keepOn));
      paint = () => {
        sub.textContent = `${Math.floor(pct)}% ${L.done}`;
      };
    }
    paint();
    timer = setInterval(() => {
      pct = Math.min(99, pct + (100 / (v.hours * 3600)) * 5);
      paint();
    }, 5000);
    node.addEventListener("click", hide);
    document.body.append(node);
    ROOT.classList.add("ols-cover");
    addEventListener("keydown", onKey, true);
  }

  window.OfficeDisguise = { show, hide, active: () => !!node };
})();
