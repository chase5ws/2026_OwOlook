(() => {
  const P = globalThis.OfficeParsers;
  const { textLines, visible, abs, images, item, clean, NOISE } = P.util;
  const PERMA = /\/posts\/|\/permalink\/|story_fbid|\/reel\/|\/videos\//;

  function keyOf(href) {
    try {
      const u = new URL(href);
      const keep = ["story_fbid", "id", "fbid", "v"].filter((k) => u.searchParams.has(k));
      return u.origin + u.pathname + (keep.length ? "?" + keep.map((k) => k + "=" + u.searchParams.get(k)).join("&") : "");
    } catch {
      return href;
    }
  }

  P.facebook = (root, base) => {
    const out = [];
    const seen = new Set();
    const boxes = [...root.querySelectorAll('[role="article"][aria-posinset], [data-pagelet^="FeedUnit"]')];
    for (const box of boxes) {
      if (boxes.some((o) => o !== box && o.contains && o.contains(box))) continue;
      if (!visible(box)) continue;
      let link = null;
      for (const a of box.querySelectorAll("a[href]")) {
        if (PERMA.test(a.getAttribute("href") || "")) {
          link = a;
          break;
        }
      }
      if (!link) continue;
      const href = abs(link.getAttribute("href"), base);
      if (!href) continue;
      const key = keyOf(href);
      if (seen.has(key)) continue;
      seen.add(key);
      const fa = box.querySelector("h2 a, h3 a, strong a");
      const from = fa ? clean(fa.textContent) : "";
      const lt = clean(link.textContent);
      const time = lt.length > 0 && lt.length <= 24 ? lt : "";
      let lines = [];
      const msg = box.querySelector('[data-ad-preview="message"]');
      if (msg) lines = textLines(msg);
      else {
        for (const d of box.querySelectorAll('div[dir="auto"]')) {
          if (d.closest("h2,h3,h4")) continue;
          for (const l of textLines(d)) if (!lines.includes(l)) lines.push(l);
        }
      }
      lines = lines.filter((l) => l !== from && l !== time && !NOISE.test(l));
      out.push(item({ key, href, from, lines, time, images: images(box) }));
    }
    return out;
  };
})();
