(() => {
  const P = globalThis.OfficeParsers;
  const { person, textLines, visible, abs, images, item, clean, NOISE } = P.util;
  const PERMA = /\/posts\/|\/permalink\/|story_fbid|\/reel\/|\/videos\/|\/watch\/?\?v=/;


  function postHref(h) {
    const m = /[?&]set=gm\.(\d+)/.exec(h);
    const g = /[?&]idorvanity=([\w.-]+)/.exec(h);
    if (m && g) return "/groups/" + g[1] + "/posts/" + m[1] + "/";
    return h;
  }

  function rank(h) {
    if (/\/posts\/|\/permalink|story_fbid/.test(h)) return 4;
    if (/\/videos\/|\/watch\/?\?v=/.test(h)) return 3;
    if (/\/reel\//.test(h)) return 2;
    if (/\/photo\/?\?fbid=/.test(h)) return 1;
    return 0;
  }

  function bestLink(box, base) {
    let best = "";
    let top = 0;
    for (const a of box.querySelectorAll("a[href]")) {
      const h = postHref(a.getAttribute("href") || "");
      const r = rank(h);
      if (r > top) {
        const u = abs(h, base);
        if (!u) continue;
        best = u;
        top = r;
        if (r === 4) break;
      }
    }
    return best;
  }

  const TIME = /^(\d+\s?(秒|分鐘?|小時|天|週|周|個月|年|s|m|h|d|w|mins?|hrs?)|剛剛|昨天|Just now|Yesterday)$/i;
  function findTime(box) {
    for (const n of box.querySelectorAll("a, span, abbr")) {
      if (n.children.length) continue;
      const t = clean(n.textContent);
      if (t.length <= 12 && TIME.test(t)) return t;
    }
    return "";
  }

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
      const href = bestLink(box, base);
      if (!href) continue;
      const key = keyOf(href);
      if (seen.has(key)) continue;
      seen.add(key);
      const fa = box.querySelector("h2 a, h3 a, strong a");
      const from = fa ? person(fa.textContent) : "";
      const lt = clean(link.textContent);
      const time = lt.length > 0 && lt.length <= 24 && !/^\d+$/.test(lt) ? lt : findTime(box);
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
    const role = (r) => `[data-ad-rendering-role="${r}"]`;
    const posts = [];
    for (const pn of root.querySelectorAll(role("profile_name"))) {
      let box = pn.parentElement;
      while (box && !box.querySelector(role("like_button")) && !box.querySelector(role("comment_button"))) box = box.parentElement;
      if (box && box.nodeType === 1 && !posts.includes(box)) posts.push(box);
    }
    for (const box of posts) {
      if (boxes.some((o) => o.contains(box) || box.contains(o))) continue;
      if (posts.some((o) => o !== box && o.contains(box))) continue;
      if (!visible(box)) continue;
      const pn = box.querySelector(role("profile_name"));
      const from = person(pn.textContent);
      let lines = [];
      const sm = box.querySelector(role("story_message"));
      if (sm) lines = textLines(sm);
      else {
        for (const r of ["title", "description"]) {
          const n = box.querySelector(role(r));
          if (n) for (const l of textLines(n)) if (!lines.includes(l)) lines.push(l);
        }
      }
      lines = lines.filter((l) => l !== from && !NOISE.test(l));
      if (!lines.length) continue;
      const href = bestLink(box, base);
      const key = href ? keyOf(href) : from + " " + lines.join(" ").slice(0, 40);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(item({ key, href, from, lines, time: findTime(box), images: images(box) }));
    }
    return out;
  };

  const CMT = /(的留言|^Comment by |^Reply by |的回覆)/;
  const DATE = /^\d{4}\s*年|^\d{1,2}\/\d{1,2}|^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)/;
  const REL = /^(\d+\s?(秒|分鐘?|小時|天|週|周|個月|年|s|m|h|d|w)|剛剛|昨天|Just now|Yesterday|大約.*前|about .*ago)$/i;

  P.facebookComments = (root) => {
    const out = [];
    const seen = new Set();
    for (const c of root.querySelectorAll('[role="article"][aria-label]')) {
      const label = c.getAttribute("aria-label") || "";
      if (!CMT.test(label) || !visible(c)) continue;
      const lines = textLines(c);
      if (!lines.length) continue;
      const from = person(lines[0]);
      const body = lines.slice(1).filter((l) => l !== "\u00b7" && !DATE.test(l) && !REL.test(l) && !NOISE.test(l) && l !== from);
      if (!body.length) continue;
      const key = from + " " + body.join(" ").slice(0, 60);
      if (seen.has(key)) continue;
      seen.add(key);
      const rel = lines.find((l) => REL.test(l)) || "";
      out.push(item({ key, href: "", from, lines: body, time: rel }));
    }
    return out;
  };
})();
