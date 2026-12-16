(() => {
  const P = globalThis.OfficeParsers;
  const { textLines, visible, abs, item, clean, cut, NOISE } = P.util;
  const JOB = /\/job\/(\w+)/;
  const SEL = 'a[href*="/job/"], a[href*="//r.104.com.tw/"]';
  const jobId = (a) => {
    const h = a.getAttribute("href") || "";
    let m = JOB.exec(h);
    if (!m && h.includes("r.104.com.tw")) {
      try {
        m = JOB.exec(new URL(h, "https://www.104.com.tw/").searchParams.get("url") || "");
      } catch {}
    }
    return m ? m[1] : "";
  };
  const STOP = new Set(["MAIN", "BODY", "HTML"]);
  const DATE = /^(?:更新|刊登)?\s*(?:\d{1,4}\/\d{1,2}(?:\/\d{1,2})?|\d+\s*(?:分鐘|小時|天)前|今天|昨天|剛剛)\s*(?:更新|刊登)?$/;

  const ids = (box) => new Set([...box.querySelectorAll(SEL)].map(jobId).filter(Boolean));

  P.job104 = (root, base) => {
    const out = [];
    const seen = new Set();
    for (const link of root.querySelectorAll(SEL)) {
      const id = jobId(link);
      if (!id || seen.has(id)) continue;
      let box = link;
      while (box.parentElement && !STOP.has(box.parentElement.tagName) && ids(box.parentElement).size === 1) box = box.parentElement;
      const co = box.querySelector('a[href*="/company/"]');
      if (!co || !visible(box)) continue;
      const href = abs("https://www.104.com.tw/job/" + id, base);
      if (!href) continue;
      seen.add(id);
      let subject = "";
      for (const a of box.querySelectorAll(SEL)) {
        subject = clean(a.textContent);
        if (subject) break;
      }
      const from = clean(co.textContent);
      const rest = textLines(box, [co, ...box.querySelectorAll(SEL)]).filter((l) => l !== subject && l !== from && !NOISE.test(l));
      const time = rest.find((l) => DATE.test(l)) || "";
      const parts = rest.filter((l) => l !== time);
      const it = item({ key: href, href, from, subject, lines: parts, time });
      it.preview = cut(parts.join("・"), 200);
      out.push(it);
    }
    return out;
  };
})();
