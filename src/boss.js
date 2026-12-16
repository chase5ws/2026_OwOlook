(() => {
  let node = null;

  const mk = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  function hue(name) {
    let h = 0;
    for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
    return h;
  }

  function build() {
    const L = window.OfficeI18n.get();
    const root = mk("div");
    root.id = "ols-boss";
    const top = mk("div", "b-top", "OwOlook");
    top.append(mk("div", "b-search", L.search));
    const ribbon = mk("div", "b-ribbon");
    L.tabs.forEach((t, i) => ribbon.append(mk("span", "b-tab" + (i === 1 ? " on" : ""), t)));
    const tools = mk("div", "b-tools");
    tools.append(mk("span", "b-new", L.newMail));
    const folders = mk("div", "b-folders");
    folders.append(mk("div", "b-fg", L.favorites));
    L.folders.forEach((f, i) => folders.append(mk("div", "b-f" + (i === 0 ? " on" : ""), f)));
    const list = mk("div", "b-list");
    list.append(mk("div", "b-lh", L.focused));
    const read = mk("div", "b-read");
    const show = (i) => {
      const [from, subject, , time, body] = L.mails[i];
      read.replaceChildren(mk("h1", "", subject), mk("div", "b-who", from + " · " + time));
      for (const line of body.split("\n")) read.append(mk("p", "", line));
      list.querySelectorAll(".b-row").forEach((r, j) => r.classList.toggle("on", i === j));
    };
    L.mails.forEach(([from, subject, preview, time], i) => {
      const row = mk("div", "b-row");
      const av = mk("div", "b-av", from.slice(0, 1).toUpperCase());
      const h = hue(from);
      av.style.background = `hsl(${h} 65% 85%)`;
      av.style.color = `hsl(${h} 45% 28%)`;
      const m = mk("div", "b-rm");
      const r1 = mk("div", "b-r1");
      r1.append(mk("span", "", from), mk("span", "b-t", time));
      m.append(r1, mk("div", "b-sub", subject), mk("div", "b-pre", preview));
      row.append(av, m);
      row.addEventListener("click", () => show(i));
      list.append(row);
    });
    const main = mk("div", "b-main");
    main.append(list, read);
    const body = mk("div", "b-body");
    body.append(mk("div", "b-rail"), folders, main);
    root.append(top, ribbon, tools, body);
    document.body.append(root);
    show(0);
    return root;
  }

  function toggle() {
    const ROOT = document.documentElement;
    if (!document.body) return;
    if (ROOT.classList.contains("ols-boss")) {
      ROOT.classList.remove("ols-boss");
      node?.remove();
      node = null;
      return;
    }
    node = build();
    ROOT.classList.add("ols-boss");
  }

  function off() {
    if (!document.documentElement.classList.contains("ols-boss")) return;
    toggle();
  }

  window.OfficeBoss = { toggle, off };
})();
