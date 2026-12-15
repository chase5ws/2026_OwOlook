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
    return out;
  };
})();
