(() => {
  const SITES = {
    "www.facebook.com": "Facebook",
    "www.instagram.com": "Instagram",
    "www.threads.com": "Threads",
    "www.threads.net": "Threads",
    "www.youtube.com": "YouTube"
  };
  const host = location.hostname;
  const known = SITES[host] || (host.endsWith(".gamer.com.tw") || host === "gamer.com.tw" ? "巴哈姆特" : null);
  if (!known) return;
  const { register, tameAccents } = window.OfficeSkin;
  const ROOT = document.documentElement;

  function pinned(e, test) {
    for (let n = e; n && n !== document.body && n !== ROOT; n = n.parentElement) {
      const pos = getComputedStyle(n).position;
      if (pos !== "fixed" && pos !== "sticky") continue;
      if (test(n.getBoundingClientRect())) return n;
    }
    return null;
  }

  function mark(n, cls) {
    if (!n || n.classList.contains(cls)) return;
    document.querySelectorAll("." + cls).forEach((o) => o !== n && o.classList.remove(cls));
    n.classList.add(cls);
  }

  function findLogo(scope) {
    if (!scope) return;
    if (scope.querySelector(".ols-logo")) return;
    const a = [...scope.querySelectorAll("a")].find((x) => {
      const r = x.getBoundingClientRect();
      return r.width > 20 && r.x < 140 && r.y < 90 && x.querySelector("svg, img, yt-icon");
    });
    if (a) a.classList.add("ols-logo");
  }

  function refresh() {
    const w = innerWidth, h = innerHeight;
    const top = document.elementsFromPoint(w / 2, 8).map((e) => pinned(e, (r) => r.top <= 2 && r.width > w * 0.6 && r.height >= 30 && r.height <= 90)).find(Boolean);
    mark(top, "ols-topbar");
    const side = top
      ? null
      : document.elementsFromPoint(24, h / 2).map((e) => pinned(e, (r) => r.left <= 2 && r.height > h * 0.6 && r.width >= 48 && r.width <= 360)).find(Boolean);
    mark(side, "ols-sidenav");
    findLogo(top || side);
    tameAccents(document.body, { hues: [[340, 360], [0, 50]] });
  }

  ROOT.classList.add("ols-social");
  register({ frame: false, refresh });
})();
