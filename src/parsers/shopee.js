(() => {
  const P = globalThis.OfficeParsers;
  const { textLines, visible, item, images, cut, clean } = P.util;
  const PRODUCT = /-i\.(\d+)\.(\d+)/;
  const PRICE = /^\$?\s*[\d,]+(?:\s*-\s*\$?\s*[\d,]+)?$/;
  const SOLD = /已售出|sold/i;
  const STOP = new Set(["MAIN", "BODY", "HTML"]);

  const ids = (box) => new Set([...box.querySelectorAll("a[href]")].map((a) => PRODUCT.exec(a.getAttribute("href") || "")?.[0]).filter(Boolean));

  P.shopee = (root, base) => {
    const out = [];
    if (PRODUCT.test(decodeURIComponent(new URL(base).pathname))) return out;
    const seen = new Set();
    for (const link of root.querySelectorAll("a[href]")) {
      const m = PRODUCT.exec(link.getAttribute("href") || "");
      if (!m || seen.has(m[0])) continue;
      let box = link;
      while (box.parentElement && !STOP.has(box.parentElement.tagName) && ids(box.parentElement).size === 1) box = box.parentElement;
      if (!visible(box)) continue;
      let href = "";
      try {
        const u = new URL(link.getAttribute("href"), base);
        if (u.protocol !== "https:") continue;
        href = u.origin + u.pathname;
      } catch {
        continue;
      }
      seen.add(m[0]);
      const lines = textLines(box).filter((l) => l !== "$");
      const alt = box.querySelector("img[alt]")?.getAttribute("alt") || "";
      const subject = lines.find((l) => l.length > 3 && !PRICE.test(l) && !SOLD.test(l)) || alt;
      const raw = textLines(box).join(" ");
      const price = (/\$\s*([\d,]+(?:\s*-\s*\$?\s*[\d,]+)?)/.exec(raw) || [])[1] || lines.find((l) => PRICE.test(l)) || "";
      const sold = lines.find((l) => SOLD.test(l)) || "";
      const rest = lines.filter((l) => l !== subject && !PRICE.test(l) && l !== sold);
      const it = item({ key: href, href, from: price ? "$" + price.replace(/^\$\s*/, "") : "蝦皮購物", subject, lines: rest, time: "", images: images(box, 1) });
      it.preview = cut([price && "$" + price.replace(/^\$\s*/, ""), sold, ...rest].filter(Boolean).join("・"), 200);
      out.push(it);
    }
    if (!out.length) hub(root, base, out);
    return out;
  };

  function hub(root, base, out) {
    const seen = new Set();
    const add = (a, from) => {
      const text = clean(a.textContent);
      if (!text || text.length > 40 || !visible(a)) return;
      let href = "";
      try {
        const u = new URL(a.getAttribute("href"), base);
        if (u.protocol !== "https:" || u.hostname !== "shopee.tw") return;
        href = u.href;
      } catch {
        return;
      }
      if (seen.has(href)) return;
      seen.add(href);
      out.push(item({ key: href, href, from, subject: text, lines: [] }));
    };
    for (const a of root.querySelectorAll('a[href*="/search?keyword="]')) add(a, "蝦皮 · 熱門搜尋");
    for (const a of root.querySelectorAll('a[href*="-cat."]')) add(a, "蝦皮 · 分類");
  }
})();
