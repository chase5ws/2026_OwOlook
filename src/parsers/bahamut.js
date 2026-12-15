(() => {
  const P = globalThis.OfficeParsers;
  const { visible, abs, item, clean } = P.util;

  P.bahamut = (root, base) => {
    const out = [];
    const seen = new Set();
    for (const row of root.querySelectorAll(".b-list__row")) {
      if (!visible(row)) continue;
      const title = row.querySelector(".b-list__main__title");
      if (!title) continue;
      const a = title.getAttribute("href") ? title : title.querySelector("a[href]") || row.querySelector(".b-list__main a[href]");
      const subject = clean(title.textContent);
      if (!a || !subject) continue;
      const href = abs(a.getAttribute("href"), base);
      if (!href || seen.has(href)) continue;
      seen.add(href);
      const user = row.querySelector(".b-list__count__user");
      const num = row.querySelector(".b-list__count__number");
      const tm = row.querySelector(".b-list__time__edittime");
      const sub = row.querySelector(".b-list__main__subtitle");
      const lines = [sub ? clean(sub.textContent) : "", num ? "回應／人氣 " + clean(num.textContent) : ""].filter(Boolean);
      out.push(item({ key: href, href, from: user ? clean(user.textContent) : "", subject, lines, time: tm ? clean(tm.textContent) : "" }));
    }
    return out;
  };
})();
