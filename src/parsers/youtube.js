(() => {
  const P = globalThis.OfficeParsers;
  const { visible, abs, images, item, clean } = P.util;

  P.youtube = (root, base) => {
    const out = [];
    const seen = new Set();
    for (const box of root.querySelectorAll("ytd-rich-item-renderer, ytd-video-renderer, ytd-grid-video-renderer, yt-lockup-view-model")) {
      if (!visible(box)) continue;
      let href = "";
      let id = "";
      for (const a of box.querySelectorAll("a[href]")) {
        const h = a.getAttribute("href") || "";
        if (h.includes("/shorts/")) {
          href = "";
          break;
        }
        const m = /\/watch\?(?:[^#]*&)?v=([\w-]+)/.exec(h);
        if (m) {
          id = m[1];
          href = abs("/watch?v=" + id, base);
          break;
        }
      }
      if (!href || seen.has(id)) continue;
      const lk = box.localName === "yt-lockup-view-model" ? box : box.querySelector("yt-lockup-view-model");
      const tnode = box.querySelector("#video-title") || (lk && lk.querySelector("yt-lockup-metadata-view-model h3"));
      const subject = tnode ? clean(tnode.getAttribute("title")) || clean(tnode.textContent) : "";
      if (!subject) continue;
      seen.add(id);
      let from = "";
      let time = "";
      let lines;
      let thumb;
      const meta = lk && !box.querySelector("#metadata-line") ? lk.querySelector("yt-content-metadata-view-model") : null;
      if (meta) {
        const leaves = [...meta.querySelectorAll("span")]
          .filter((s) => s.children.length === 0)
          .map((s) => clean(s.textContent))
          .filter((t) => t && !/^[·•]$/.test(t));
        const VIEWS = /(次觀看|次收看|views?|watching|觀看)/i;
        const COUNT = (t) => VIEWS.test(t) || /^[\d.,]+\s*[萬万億KkMmBb]?\+?$/.test(t);
        const ch = [...box.querySelectorAll('a[href^="/@"], a[href^="/channel/"], a[href^="/c/"]')].map((a) => clean(a.textContent)).find(Boolean) || "";
        let rest = leaves;
        if (ch) {
          from = ch;
          rest = leaves.filter((t) => t !== ch);
        } else if (leaves.length && !COUNT(leaves[0])) {
          from = leaves[0];
          rest = leaves.slice(1);
        }
        if (!from) {
          for (const n of lk.querySelectorAll("[aria-label]")) {
            const m = /^(?:前往頻道|Go to channel)[:：]?\s*(.+)$/i.exec(clean(n.getAttribute("aria-label")));
            if (m) {
              from = m[1];
              break;
            }
          }
        }
        time = rest.length > 1 ? rest[rest.length - 1] : "";
        lines = [rest.slice(0, time ? -1 : undefined).join(" · ")].filter(Boolean);
        thumb = lk.querySelector("yt-thumbnail-view-model");
      } else {
        const ch = box.querySelector("ytd-channel-name a") || box.querySelector("ytd-channel-name");
        from = ch ? clean(ch.textContent) : "";
        const spans = [...box.querySelectorAll("#metadata-line span")].map((s) => clean(s.textContent)).filter(Boolean);
        time = spans.length > 1 ? spans[spans.length - 1] : "";
        const desc = box.querySelector("#description-text");
        lines = [spans.join(" · "), desc ? clean(desc.textContent) : ""].filter(Boolean);
        thumb = box.querySelector("ytd-thumbnail");
      }
      let imgs = thumb ? images(thumb, 1) : [];
      if (!imgs.length) imgs = ["https://i.ytimg.com/vi/" + id + "/mqdefault.jpg"];
      out.push(item({ key: href, href, from, subject, lines, time, images: imgs }));
    }
    return out;
  };
})();
