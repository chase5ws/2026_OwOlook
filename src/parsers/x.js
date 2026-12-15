(() => {
  const P = globalThis.OfficeParsers;
  const { textLines, visible, abs, images, item, clean } = P.util;
  const STATUS = /^\/([^/]+)\/status\/(\d+)/;

  P.x = (root, base) => {
    const out = [];
    if (/\/status\/\d+/.test(new URL(base).pathname)) return out;
    const seen = new Set();
    for (const box of root.querySelectorAll('article[data-testid="tweet"], article[role="article"]')) {
      if (!visible(box)) continue;
      let m = null;
      let link = null;
      const t = box.querySelector("time");
      for (const a of [t?.closest("a"), ...box.querySelectorAll('a[href*="/status/"]')]) {
        if (!a) continue;
        m = STATUS.exec(a.getAttribute("href") || "");
        if (m) {
          link = a;
          break;
        }
      }
      if (!m) continue;
      const href = abs("/" + m[1] + "/status/" + m[2], base);
      if (!href || seen.has(href)) continue;
      seen.add(href);
      const nameBox = box.querySelector('[data-testid="User-Name"]');
      const parts = nameBox ? textLines(nameBox) : [];
      const from = parts[0] || m[1];
      const time = t ? clean(t.textContent) || clean(t.getAttribute("datetime")) : "";
      const textBox = box.querySelector('[data-testid="tweetText"]');
      const lines = textBox ? textLines(textBox) : [];
      const imgs = [...box.querySelectorAll('[data-testid="tweetPhoto"] img')].map((i) => i.getAttribute("src") || "").filter((s) => /^https:/.test(s));
      out.push(item({ key: href, href, from, lines, time, images: imgs.length ? [...new Set(imgs)] : images(box, 4) }));
    }
    return out;
  };
})();
