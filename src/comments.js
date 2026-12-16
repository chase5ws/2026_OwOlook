(() => {
  const ID = /\/comments\/([a-z0-9]+)/i;
  const cache = new Map();

  function supports(href) {
    try {
      const u = new URL(href);
      return u.hostname === location.hostname && /(^|\.)reddit\.com$/.test(u.hostname) && ID.test(u.pathname);
    } catch {
      return false;
    }
  }

  function flatten(children, depth, out) {
    for (const c of children || []) {
      const d = c && c.kind === "t1" ? c.data : null;
      if (!d || !d.body) continue;
      out.push({ author: d.author || "?", body: String(d.body), depth: Math.min(depth, 4), score: d.score, time: d.created_utc });
      if (d.replies && d.replies.data) flatten(d.replies.data.children, depth + 1, out);
    }
  }

  function load(href) {
    const id = ID.exec(new URL(href).pathname)[1];
    if (cache.has(id)) return cache.get(id);
    const p = (async () => {
      const r = await fetch("/comments/" + id + ".json?limit=100&depth=3&raw_json=1", { credentials: "same-origin", headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error(String(r.status));
      const j = await r.json();
      const out = [];
      flatten(j[1] && j[1].data && j[1].data.children, 0, out);
      return out;
    })();
    cache.set(id, p);
    p.catch(() => cache.delete(id));
    return p;
  }

  window.OfficeComments = { supports, load };
})();
