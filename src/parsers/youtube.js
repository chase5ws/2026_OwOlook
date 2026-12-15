(() => {
  const P = globalThis.OfficeParsers;
  const { visible, abs, images, item, clean } = P.util;

  P.youtube = (root, base) => {
    const out = [];
    const seen = new Set();
    for (const box of root.querySelectorAll("ytd-rich-item-renderer, ytd-video-renderer, ytd-grid-video-renderer")) {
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
      const tnode = box.querySelector("#video-title");
      const subject = tnode ? clean(tnode.textContent) || clean(tnode.getAttribute("title")) : "";
      if (!subject) continue;
      seen.add(id);
      const ch = box.querySelector("ytd-channel-name a") || box.querySelector("ytd-channel-name");
      const from = ch ? clean(ch.textContent) : "";
      const spans = [...box.querySelectorAll("#metadata-line span")].map((s) => clean(s.textContent)).filter(Boolean);
      const time = spans.length > 1 ? spans[spans.length - 1] : "";
      const desc = box.querySelector("#description-text");
      const lines = [spans.join(" · "), desc ? clean(desc.textContent) : ""].filter(Boolean);
      const thumb = box.querySelector("ytd-thumbnail");
      out.push(item({ key: href, href, from, subject, lines, time, images: thumb ? images(thumb, 1) : [] }));
    }
    return out;
  };
})();
