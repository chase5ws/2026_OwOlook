(() => {
  const P = globalThis.OfficeParsers;
  const { textLines, visible, abs, images, item, clean, NOISE } = P.util;
  const POST = /^\/@([^/]+)\/post\/([^/?#]+)/;

  P.threads = (root, base) => {
    const out = [];
    const seen = new Set();
    for (const box of root.querySelectorAll("[data-pressable-container]")) {
      if (box.closest('[role="complementary"], aside, nav')) continue;
      let link = null;
      let m = null;
      for (const a of box.querySelectorAll("a[href]")) {
        m = POST.exec(a.getAttribute("href") || "");
        if (m) {
          link = a;
          break;
        }
      }
      if (!link) continue;
      const href = abs("/@" + m[1] + "/post/" + m[2], base);
      if (!href || seen.has(href) || !visible(box)) continue;
      seen.add(href);
      let from = "";
      let fromNode = null;
      for (const a of box.querySelectorAll('a[href^="/@"]')) {
        if (/^\/@[^/]+\/?$/.test(a.getAttribute("href"))) {
          from = clean(a.textContent);
          if (from) {
            fromNode = a;
            break;
          }
        }
      }
      from = from || m[1];
      const t = box.querySelector("time");
      const time = t ? clean(t.textContent) || clean(t.getAttribute("title")) : "";
      const lines = textLines(box, [fromNode, t].filter(Boolean)).filter((l) => l !== from && l !== time && l !== "@" + m[1] && !NOISE.test(l));
      out.push(item({ key: href, href, from, lines, time, images: images(box) }));
    }
    return out;
  };
})();
