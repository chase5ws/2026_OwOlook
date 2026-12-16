(() => {
  const P = globalThis.OfficeParsers;
  const { visible, abs, images, item, clean, textLines } = P.util;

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
    if (!out.length) posts(root, base, out, seen);
    if (!out.length) boards(root, base, out, seen);
    if (!out.length) news(root, base, out, seen);
    return out;
  };

  function lazyImages(scope, limit) {
    const out = [];
    for (const img of scope.querySelectorAll("img")) {
      const src = img.getAttribute("data-src") || img.getAttribute("src") || "";
      if (!/^https:/.test(src) || out.includes(src)) continue;
      out.push(src);
      if (out.length >= limit) break;
    }
    return out;
  }

  function posts(root, base, out, seen) {
    const head = root.querySelector(".c-post__header__title");
    const topic = head ? clean(head.textContent) : "";
    let n = 0;
    for (const sec of root.querySelectorAll('section.c-section[id^="post_"]')) {
      const body = sec.querySelector(".c-article__content");
      if (!body || !visible(sec)) continue;
      n++;
      const id = (sec.getAttribute("id") || "").slice(5);
      let href;
      try {
        const u = new URL(base);
        u.hash = "post_" + id;
        href = u.href;
      } catch {
        continue;
      }
      if (seen.has(href)) continue;
      seen.add(href);
      const user = sec.querySelector(".c-post__header__author .username");
      const floor = sec.querySelector(".c-post__header__author .floor");
      const tm = sec.querySelector(".c-post__header__info .edittime");
      const time = tm ? clean(tm.textContent).replace(/\s*編輯$/, "") : "";
      const subject = (n === 1 ? "" : "RE: ") + (topic || (floor ? clean(floor.textContent) : ""));
      const lines = textLines(body);
      if (!lines.length) continue;
      out.push(item({ key: href, href, from: user ? clean(user.textContent) : "", subject, lines, time, images: lazyImages(body, 6) }));
    }
  }

  function boards(root, base, out, seen) {
    for (const card of root.querySelectorAll("[data-rank]")) {
      if (!visible(card)) continue;
      const name = card.querySelector("h3");
      const board = name && name.closest('a[href*="B.php"]');
      if (!board) continue;
      const hot = card.querySelector('a[href*="C.php"]');
      const hotTitle = hot ? clean(hot.textContent) : "";
      const href = abs((hot || board).getAttribute("href"), base);
      if (!href || seen.has(href)) continue;
      seen.add(href);
      const mod = [...card.querySelectorAll("span")].map((s) => clean(s.textContent)).find((t) => /^板主[:：]/.test(t)) || "";
      const pop = card.querySelector("data[value]");
      const lines = [mod, pop ? "人氣 " + clean(pop.textContent) : ""].filter(Boolean);
      out.push(item({ key: href, href, from: clean(name.textContent), subject: hotTitle || clean(name.textContent), lines, images: lazyImages(board, 1) }));
    }
  }

  function news(root, base, out, seen) {
    for (const a of root.querySelectorAll('a[href*="gnn.gamer.com.tw/detail.php"]')) {
      const m = /[?&]sn=(\d+)/.exec(a.getAttribute("href") || "");
      if (!m || !visible(a)) continue;
      const href = abs("https://gnn.gamer.com.tw/detail.php?sn=" + m[1], base);
      if (!href || seen.has(href)) continue;
      const lines = textLines(a);
      const cat = lines.length > 1 && lines[0].length <= 8 ? lines[0] : "";
      const title = cat ? lines.slice(1) : lines;
      if (!title.length) continue;
      seen.add(href);
      out.push(item({ key: href, href, from: "巴哈 GNN" + (cat ? " · " + cat : ""), lines: title, images: images(a, 1) }));
    }
  }
})();
