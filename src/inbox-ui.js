(() => {
  const { el } = window.OfficeSkin;

  const FAKE = [
    ["王經理", "Q4 預算檢討", "各部門請於週五前回覆預算調整建議。", "09:12", "附件是第四季預算表，請各部門確認金額後回覆，若有調整請附上說明。\n\n謝謝。"],
    ["行政部", "週會記錄 (12/14)", "會議記錄已上傳，請確認待辦事項。", "昨天", "本週會議記錄如下：\n1. 專案時程維持不變\n2. 下週三前完成測試報告\n3. 新進同仁訓練安排於下週四"],
    ["人資小組", "年度健康檢查報名", "請於本月底前完成線上報名。", "週一", "今年度健康檢查已開放報名，請於本月底前完成線上報名，逾期恕不受理。"],
    ["資訊室", "系統維護通知", "本週六 22:00 至 24:00 進行例行維護。", "週一", "維護期間內部系統將暫停服務，請提前儲存工作。"],
    ["財務部", "差旅費用報支提醒", "11 月份差旅單據請於 12/20 前送件。", "12/10", "請依公司規定檢附發票與行程說明，逾期將併入下月處理。"],
    ["採購組", "辦公用品叫貨", "新一輪叫貨清單，請確認需求數量。", "12/09", "附上叫貨清單，需要補充的品項請直接回覆。"]
  ].map(([from, subject, preview, time, body], i) => ({ key: "fake-" + i, href: "", from, subject, preview, body, time, images: [] }));

  const initial = (s) => (s || "?").replace(/^[@\s]+/, "").slice(0, 1).toUpperCase() || "?";
  const sigOf = (it) => [it.from, it.subject, it.preview, it.body, it.time, it.images.join("|")].join("\u0001");

  function view(cls, opts) {
    const rows = new Map();
    const read = new Set();
    let selected = null;
    let lastMore = 0;
    let stale = 0;
    let lastCount = 0;

    const count = el("span", { class: "ols-list-count" });
    const list = el("div", { class: "ols-list", role: "listbox" });
    const pane = el("div", { class: "ols-reading" });
    const root = el("div", { class: "ols-view " + cls }, [
      el("div", { class: "ols-list-col" }, [
        el("div", { class: "ols-list-head" }, [el("span", { class: "ols-list-title", text: "收件匣" }), count]),
        list
      ]),
      pane
    ]);

    let syncing = false;

    function showEmpty() {
      const text = syncing && !rows.size ? "正在同步收件匣…" : "選取要讀取的項目";
      const cur = pane.firstChild;
      if (cur && pane.childNodes.length === 1 && cur.className === "ols-empty" && cur.textContent === text) return;
      pane.replaceChildren(el("div", { class: "ols-empty", text }));
    }

    function sync(on) {
      if (syncing === on) return;
      syncing = on;
      if (!selected) showEmpty();
    }

    function renderPane(it) {
      const head = el("div", { class: "ols-read-head" }, [
        el("div", { class: "ols-avatar ols-avatar-lg", text: initial(it.from) }),
        el("div", { class: "ols-read-meta" }, [
          el("div", { class: "ols-read-from", text: it.from || "(未知寄件者)" }),
          el("div", { class: "ols-read-time", text: it.time })
        ])
      ]);
      const body = el("div", { class: "ols-read-body" });
      for (const line of it.body.split("\n")) body.append(el("p", { text: line }));
      const parts = [el("h1", { class: "ols-read-subject", text: it.subject || "(無主旨)" }), head, body];
      if (it.images.length) {
        const imgs = el("div", { class: "ols-read-images" });
        for (const src of it.images) imgs.append(el("img", { src, alt: "", referrerpolicy: "no-referrer" }));
        parts.push(imgs);
      }
      if (it.href && /^https:\/\//.test(it.href)) {
        parts.push(el("button", { class: "ols-open", text: "在原網頁開啟", onclick: () => opts.open(it.href) }));
      }
      pane.replaceChildren(...parts);
      pane.scrollTop = 0;
    }

    function select(key) {
      const r = rows.get(key);
      if (!r) return;
      if (selected && rows.get(selected)) rows.get(selected).node.classList.remove("selected");
      selected = key;
      read.add(key);
      r.node.classList.add("selected");
      r.node.classList.remove("unread");
      renderPane(r.item);
    }

    function fill(node, it) {
      node.querySelector(".ols-avatar").textContent = initial(it.from);
      node.querySelector(".ols-from").textContent = it.from || "(未知寄件者)";
      node.querySelector(".ols-time").textContent = it.time;
      node.querySelector(".ols-subject-text").textContent = it.subject || "(無主旨)";
      node.querySelector(".ols-clip").style.display = it.images.length ? "inline-block" : "none";
      node.querySelector(".ols-preview").textContent = it.preview;
    }

    function make(it) {
      const node = el(
        "div",
        { class: "ols-row" + (read.has(it.key) ? "" : " unread"), role: "option", tabindex: "0" },
        [
          el("div", { class: "ols-avatar" }),
          el("div", { class: "ols-row-main" }, [
            el("div", { class: "ols-row-top" }, [el("span", { class: "ols-from" }), el("span", { class: "ols-time" })]),
            el("div", { class: "ols-row-subject" }, [el("span", { class: "ols-subject-text" }), el("span", { class: "ols-clip" })]),
            el("div", { class: "ols-preview" })
          ])
        ]
      );
      node.addEventListener("click", () => select(it.key));
      node.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          select(it.key);
        }
      });
      fill(node, it);
      return node;
    }

    function update(items) {
      let prev = null;
      for (const it of items) {
        let r = rows.get(it.key);
        if (!r) {
          r = { node: make(it), item: it, sig: sigOf(it) };
          rows.set(it.key, r);
          if (prev) prev.node.after(r.node);
          else list.prepend(r.node);
        } else {
          const sig = sigOf(it);
          if (sig !== r.sig) {
            r.sig = sig;
            r.item = it;
            fill(r.node, it);
            if (selected === it.key) renderPane(it);
          }
        }
        prev = r;
      }
      count.textContent = rows.size ? String(rows.size) : "";
      if (!selected) showEmpty();
      moreIfShort();
    }

    function moreIfShort() {
      if (!opts.more) return;
      const short = list.scrollHeight <= list.clientHeight + 40;
      if (rows.size !== lastCount) stale = 0;
      lastCount = rows.size;
      if (short && stale < 3) maybeMore(true);
    }

    function maybeMore(auto) {
      const now = performance.now();
      if (now - lastMore < 1200) return;
      lastMore = now;
      if (auto) stale++;
      opts.more();
    }

    list.addEventListener(
      "scroll",
      () => {
        if (list.scrollTop + list.clientHeight >= list.scrollHeight - 60) {
          stale = 0;
          if (opts.more) maybeMore(false);
        }
      },
      { passive: true }
    );

    function reset() {
      rows.clear();
      selected = null;
      list.replaceChildren();
      count.textContent = "";
      stale = 0;
      lastCount = 0;
      showEmpty();
    }

    showEmpty();
    return { root, update, reset, sync, size: () => rows.size };
  }

  function create(opts) {
    const real = view("ols-real", { open: opts.open, more: opts.more });
    const fake = view("ols-fake", { open: opts.open });
    fake.update(FAKE);
    const root = el("div", { id: "ols-inbox" }, [real.root, fake.root]);
    return {
      root,
      update: real.update,
      reset: real.reset,
      sync: real.sync,
      size: real.size
    };
  }

  window.OfficeInbox = { create };
})();
