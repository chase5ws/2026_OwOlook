(() => {
  const P = (globalThis.OfficeParsers = globalThis.OfficeParsers || {});
  const BLOCK = new Set(["DIV", "P", "BR", "LI", "UL", "OL", "H1", "H2", "H3", "H4", "H5", "H6", "ARTICLE", "SECTION", "HEADER", "FOOTER", "TABLE", "TR"]);
  const SKIP = new Set(["SCRIPT", "STYLE", "SVG", "BUTTON", "NOSCRIPT"]);
  const clean = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const tag = (e) => String(e.tagName || "").toUpperCase();

  function textLines(root, skipNodes) {
    const out = [];
    let buf = "";
    const flush = () => {
      const t = clean(buf);
      if (t) out.push(t);
      buf = "";
    };
    const walk = (n) => {
      if (n.nodeType === 3) {
        buf += n.textContent;
        return;
      }
      if (n.nodeType !== 1) return;
      const t = tag(n);
      if (SKIP.has(t) || n.getAttribute("role") === "button" || (skipNodes && skipNodes.includes(n))) return;
      const block = BLOCK.has(t);
      if (block) flush();
      for (const c of n.childNodes) walk(c);
      if (block) flush();
    };
    walk(root);
    flush();
    return out;
  }

  function visible(e) {
    return typeof e.getClientRects !== "function" || e.getClientRects().length > 0;
  }

  function abs(href, base) {
    try {
      const u = new URL(href, base);
      return u.protocol === "https:" ? u.href : "";
    } catch {
      return "";
    }
  }

  function images(root, limit = 6) {
    const out = [];
    for (const img of root.querySelectorAll("img")) {
      const src = img.getAttribute("src") || "";
      const alt = img.getAttribute("alt") || "";
      if (!/^https:/.test(src) || /emoji/i.test(src)) continue;
      if (/大頭貼|頭像|profile picture|avatar/i.test(alt)) continue;
      if (img.closest("h2,h3,h4,header")) continue;
      if (!out.includes(src)) out.push(src);
      if (out.length >= limit) break;
    }
    return out;
  }

  const person = (s) => clean(s).replace(/\s*[·•].*$/, "").trim();
  const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

  function item({ key, href, from, lines, time = "", images: imgs = [], subject = "" }) {
    const ls = lines.filter(Boolean);
    const subj = subject || ls[0] || "";
    const rest = subject ? ls : ls.slice(1);
    return {
      key,
      href,
      from: from || "",
      subject: cut(subj.replace(/\s0$/, ""), 140),
      preview: cut(rest.join(" "), 200),
      body: ls.join("\n"),
      time,
      images: imgs
    };
  }

  const NOISE = /^(·|•|\d+([.,]\d+)?\s?[KkMm萬万]?|翻譯|翻译|Translate|See translation|查看翻譯|已驗證|Verified|讚|回覆|分享|Like|Reply|Share|Sponsored|贊助|追蹤|追蹤中|加入|已加入|Follow|Following|Join|Joined|0)$/;

  P.util = { person, textLines, visible, abs, images, item, clean, cut, NOISE };
})();
