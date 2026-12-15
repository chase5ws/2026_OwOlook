(() => {
  const P = globalThis.OfficeParsers;
  const { textLines, visible, abs, item, clean, cut, NOISE } = P.util;
  const JOB = /\/job\/(\w+)/;
  const STOP = new Set(["MAIN", "BODY", "HTML"]);
  const DATE = /^(?:更新|刊登)?\s*(?:\d{1,4}\/\d{1,2}(?:\/\d{1,2})?|\d+\s*(?:分鐘|小時|天)前|今天|昨天|剛剛)\s*(?:更新|刊登)?$/;

  const ids = (box) => new Set([...box.querySelectorAll('a[href*="/job/"]')].map((a) => (JOB.exec(a.getAttribute("href") || "") || [])[1]).filter(Boolean));

  P.job104 = (root, base) => {
    const out = [];
    const seen = new Set();
    for (const link of root.querySelectorAll('a[href*="/job/"]')) {
      const m = JOB.exec(link.getAttribute("href") || "");
      if (!m || seen.has(m[1])) continue;
      let box = link;
      while (box.parentElement && !STOP.has(box.parentElement.tagName) && ids(box.parentElement).size === 1) box = box.parentElement;
      const co = box.querySelector('a[href*="/company/"]');
      if (!co || !visible(box)) continue;
      const href = abs("/job/" + m[1], base);
      if (!href) continue;
      seen.add(m[1]);
      let subject = "";
      for (const a of box.querySelectorAll('a[href*="/job/"]')) {
        subject = clean(a.textContent);
        if (subject) break;
      }
      const from = clean(co.textContent);
      const rest = textLines(box, [co, ...box.querySelectorAll('a[href*="/job/"]')]).filter((l) => l !== subject && l !== from && !NOISE.test(l));
      const time = rest.find((l) => DATE.test(l)) || "";
      const parts = rest.filter((l) => l !== time);
      const it = item({ key: href, href, from, subject, lines: parts, time });
      it.preview = cut(parts.join("・"), 200);
      out.push(it);
    }
    return out;
  };
})();
