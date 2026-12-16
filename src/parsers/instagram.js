(() => {
  const P = globalThis.OfficeParsers;
  const { textLines, visible, abs, images, item, clean, NOISE } = P.util;
  const POST = /^\/(?:[^/]+\/)?(p|reel)\/([\w-]+)/;

  P.instagram = (root, base) => {
    const out = [];
    const seen = new Set();
    for (const box of root.querySelectorAll("article")) {
      if (!visible(box)) continue;
      let m = null;
      for (const a of box.querySelectorAll("a[href]")) {
        m = POST.exec(a.getAttribute("href") || "");
        if (m) break;
      }
      if (!m) continue;
      const href = abs("/" + m[1] + "/" + m[2] + "/", base);
      if (!href || seen.has(href)) continue;
      seen.add(href);
      let from = "";
      for (const a of box.querySelectorAll('header a[href^="/"]')) {
        from = clean(a.textContent);
        if (from) break;
      }
      if (!from) {
        for (const a of box.querySelectorAll('a[href^="/"]')) {
          const h = a.getAttribute("href") || "";
          const um = /^\/([\w.]+)\/?$/.exec(h);
          if (um && !/^(p|reel|reels|explore|direct|accounts|stories)$/.test(um[1])) {
            from = clean(a.textContent) || um[1];
            break;
          }
        }
      }
      const t = box.querySelector("time");
      const time = t ? clean(t.textContent) || clean(t.getAttribute("title")) : "";
      const lines = [];
      for (const n of box.querySelectorAll('h1, span[dir="auto"]')) {
        if (n.closest("header")) continue;
        for (const l of textLines(n)) if (!lines.includes(l)) lines.push(l);
      }
      const body = lines.filter((l) => l !== from && l !== time && !NOISE.test(l));
      out.push(item({ key: href, href, from, lines: body, time, images: images(box) }));
    }
    if (!out.length) fromTimes(root, base, out, seen);
    return out;
  };

  const STOP = new Set(["MAIN", "BODY", "HTML"]);
  const NOT_USER = /^\/(?:p|reel|reels|explore|direct|accounts|stories)\//;

  function fromTimes(root, base, out, seen) {
    for (const t of root.querySelectorAll("time")) {
      let box = t;
      while (box.parentElement && !STOP.has(box.parentElement.tagName) && box.parentElement.querySelectorAll("time").length === 1) box = box.parentElement;
      let m = null;
      for (const a of box.querySelectorAll('a[href*="/p/"], a[href*="/reel/"]')) {
        m = POST.exec(a.getAttribute("href") || "");
        if (m) break;
      }
      if (!m || !visible(box)) continue;
      const href = abs("/" + m[1] + "/" + m[2] + "/", base);
      if (!href || seen.has(href)) continue;
      seen.add(href);
      let from = "";
      for (const a of box.querySelectorAll('a[href^="/"]')) {
        if (NOT_USER.test(a.getAttribute("href")) || POST.test(a.getAttribute("href"))) continue;
        from = clean(a.textContent);
        if (from) break;
      }
      const time = clean(t.textContent) || clean(t.getAttribute("title"));
      const skip = [t, ...box.querySelectorAll('a[href^="/"]')];
      const body = textLines(box, skip).map((l) => (from && l.startsWith(from + " ") ? l.slice(from.length).trim() : l)).filter((l) => l !== from && l !== time && !NOISE.test(l));
      out.push(item({ key: href, href, from, lines: body, time, images: images(box) }));
    }
  }
})();
