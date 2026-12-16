(() => {
  const P = globalThis.OfficeParsers;
  const { textLines, visible, abs, images, item, clean } = P.util;

  P.reddit = (root, base) => {
    const out = [];
    const seen = new Set();
    if (/\/comments\//.test(new URL(base).pathname)) return thread(root, base);
    const add = (href, from, subject, lines, time, imgs) => {
      if (!href || seen.has(href) || !subject) return;
      seen.add(href);
      out.push(item({ key: href, href, from, subject, lines, time, images: imgs }));
    };
    for (const p of root.querySelectorAll("shreddit-post")) {
      if (!visible(p)) continue;
      const pl = p.getAttribute("permalink");
      if (!pl) continue;
      const href = abs(pl, base);
      const sub = p.getAttribute("subreddit-prefixed-name") || "";
      const author = p.getAttribute("author") || "";
      const lines = [];
      const body = p.querySelector('[slot="text-body"]');
      if (body) lines.push(...textLines(body));
      const score = p.getAttribute("score");
      const comments = p.getAttribute("comment-count");
      if (score || comments) lines.push([score && score + " 讚", comments && comments + " 則留言"].filter(Boolean).join(" · "));
      const imgs = [...p.querySelectorAll('img[src^="https://"]')]
        .filter((i) => !/avatar|icon|emoji|award/i.test((i.getAttribute("src") || "") + (i.getAttribute("alt") || "")))
        .map((i) => i.getAttribute("src"));
      const thumb = p.getAttribute("content-href");
      if (!imgs.length && thumb && /\.(jpe?g|png|gif|webp)(\?|$)/i.test(thumb) && /^https:/.test(thumb)) imgs.push(thumb);
      add(href, [sub, author && "u/" + author].filter(Boolean).join(" · "), clean(p.getAttribute("post-title")), lines, when(p.getAttribute("created-timestamp")), [...new Set(imgs)].slice(0, 4));
    }
    for (const t of root.querySelectorAll("div.thing.link")) {
      if (!visible(t)) continue;
      const pl = t.getAttribute("data-permalink");
      if (!pl) continue;
      const href = abs(pl, base);
      const title = t.querySelector("a.title");
      const sub = t.getAttribute("data-subreddit-prefixed") || "";
      const author = t.getAttribute("data-author") || "";
      const tm = t.querySelector("time");
      const c = t.getAttribute("data-comments-count");
      add(href, [sub, author && "u/" + author].filter(Boolean).join(" · "), clean(title?.textContent), [t.getAttribute("data-score") && t.getAttribute("data-score") + " 讚", c && c + " 則留言"].filter(Boolean), tm ? clean(tm.textContent) : "", images(t, 2));
    }
    return out;
  };

  function when(ts) {
    const d = new Date(clean(ts));
    if (isNaN(d)) return "";
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    if (d.toDateString() === now.toDateString()) return pad(d.getHours()) + ":" + pad(d.getMinutes());
    return (d.getFullYear() === now.getFullYear() ? "" : d.getFullYear() + "/") + (d.getMonth() + 1) + "/" + d.getDate();
  }

  function thread(root, base) {
    const out = [];
    const post = root.querySelector("shreddit-post");
    if (post) {
      const body = post.querySelector('[slot="text-body"]');
      const sub = post.getAttribute("subreddit-prefixed-name") || "";
      const author = post.getAttribute("author") || "";
      out.push(item({ key: "post", href: abs(post.getAttribute("permalink") || "", base) || base, from: [sub, author && "u/" + author].filter(Boolean).join(" · "), subject: clean(post.getAttribute("post-title")), lines: body ? textLines(body) : [], images: images(post, 4) }));
    }
    const seen = new Set();
    for (const c of root.querySelectorAll("shreddit-comment")) {
      if (!visible(c)) continue;
      const id = c.getAttribute("thingid") || c.getAttribute("permalink") || "";
      if (!id || seen.has(id)) continue;
      const box = c.querySelector('[slot="comment"]');
      const lines = box ? textLines(box) : [];
      if (!lines.length) continue;
      seen.add(id);
      const depth = Number(c.getAttribute("depth") || 0);
      const tm = c.querySelector("time");
      out.push(item({ key: id, href: abs(c.getAttribute("permalink") || "", base), from: (depth > 0 ? "\u21b3 ".repeat(1) : "") + "u/" + (c.getAttribute("author") || "?"), lines, time: tm ? clean(tm.textContent) : "" }));
    }
    return out;
  }
})();
