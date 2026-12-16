(() => {
  const P = globalThis.OfficeParsers;
  const { textLines, visible, abs, images, item, clean } = P.util;
  const STATUS = /^\/([^/]+)\/status\/(\d+)/;
  const SKIP = /^(翻譯自.*|顯示原文|顯示更多|Show more|Translated from.*|Show original|\d+([.,]\d+)?\s?[KkMm萬万]?|\d{1,2}:\d{2}(:\d{2})?)$/;
  const AD = /^(來自 .+ 的廣告|廣告|推廣|Ad|Promoted)$/;

  P.x = (root, base) => {
    const out = [];
    const seen = new Set();
    for (const box of root.querySelectorAll("article")) {
      if (!visible(box)) continue;
      let m = null;
      for (const a of box.querySelectorAll('a[href*="/status/"]')) {
        m = STATUS.exec(a.getAttribute("href") || "");
        if (m) break;
      }
      if (!m) continue;
      const href = abs("/" + m[1] + "/status/" + m[2], base);
      if (!href || seen.has(href)) continue;
      seen.add(href);
      const all = textLines(box);
      if (all.some((l) => AD.test(l))) continue;
      const at = all.findIndex((l, i) => i < 6 && /^@\w+$/.test(l));
      const nameBox = box.querySelector('[data-testid="User-Name"]');
      const parts = nameBox ? textLines(nameBox) : [];
      const t = box.querySelector("time");
      let from = parts[0] || (at > 0 ? all[at - 1] : "") || m[1];
      let time = t ? clean(t.textContent) || clean(t.getAttribute("datetime")) : "";
      let rest = all;
      if (at >= 0) {
        if (!time && all[at + 1] && all[at + 1].length <= 12) time = all[at + 1];
        rest = all.slice(at + 1 + (time && all[at + 1] === time ? 1 : 0));
      }
      const textBox = box.querySelector('[data-testid="tweetText"]');
      const kept = (textBox ? textLines(textBox) : rest).filter((l) => l !== from && l !== time && !SKIP.test(l));
      const lines = kept.filter((l, i) => l !== kept[i - 1] && l !== kept[i + 1]);
      const photos = [...box.querySelectorAll("img")].map((i) => i.getAttribute("src") || "").filter((s) => /^https:\/\/pbs\.twimg\.com\/media\//.test(s));
      const imgs = photos.length ? [...new Set(photos)].slice(0, 4) : [...box.querySelectorAll('[data-testid="tweetPhoto"] img')].map((i) => i.getAttribute("src") || "").filter((s) => /^https:/.test(s));
      out.push(item({ key: href, href, from, lines, time, images: imgs }));
    }
    return out;
  };
})();
