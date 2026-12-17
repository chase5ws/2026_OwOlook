(() => {
  const { el } = window.OfficeSkin;
  const t = window.OfficeI18n.t;

  const FAKE = [
    ["王經理", "Q4 預算檢討", "各部門請於週五前回覆預算調整建議。", "09:12", "附件是第四季預算表，請各部門確認金額後回覆，若有調整請附上說明。\n\n謝謝。"],
    ["行政部", "週會記錄 (12/14)", "會議記錄已上傳，請確認待辦事項。", "昨天", "本週會議記錄如下：\n1. 專案時程維持不變\n2. 下週三前完成測試報告\n3. 新進同仁訓練安排於下週四"],
    ["人資小組", "年度健康檢查報名", "請於本月底前完成線上報名。", "週一", "今年度健康檢查已開放報名，請於本月底前完成線上報名，逾期恕不受理。"],
    ["資訊室", "系統維護通知", "本週六 22:00 至 24:00 進行例行維護。", "週一", "維護期間內部系統將暫停服務，請提前儲存工作。"],
    ["財務部", "差旅費用報支提醒", "11 月份差旅單據請於 12/20 前送件。", "12/10", "請依公司規定檢附發票與行程說明，逾期將併入下月處理。"],
    ["採購組", "辦公用品叫貨", "新一輪叫貨清單，請確認需求數量。", "12/09", "附上叫貨清單，需要補充的品項請直接回覆。"]
  ].map(([from, subject, preview, time, body], i) => ({ key: "fake-" + i, href: "", from, subject, preview, body, time, images: [] }));

  const FAKE_EN = [
    ["Manager Wang", "Q4 budget review", "Please reply with budget adjustments by Friday.", "09:12", "Attached is the Q4 budget sheet. Please confirm the amounts and reply, with notes for any change.\n\nThanks."],
    ["Admin", "Weekly meeting notes (12/14)", "Notes are uploaded. Please check the action items.", "Yesterday", "This week's notes:\n1. Project schedule unchanged\n2. Test report due before next Wednesday\n3. New hire training on next Thursday"],
    ["HR team", "Annual health check sign-up", "Please sign up online before the end of the month.", "Mon", "Annual health check sign-up is open. Please register online before the end of the month."],
    ["IT desk", "System maintenance notice", "Routine maintenance Saturday 22:00 to 24:00.", "Mon", "Internal systems will be unavailable during maintenance. Please save your work beforehand."],
    ["Finance", "Travel expense reminder", "Submit November receipts by 12/20.", "12/10", "Please attach receipts and trip notes per policy. Late items move to next month."],
    ["Procurement", "Office supplies order", "New order list. Please confirm quantities.", "12/09", "The order list is attached. Reply with any items to add."]
  ].map(([from, subject, preview, time, body], i) => ({ key: "fake-" + i, href: "", from, subject, preview, body, time, images: [] }));

  const initial = (s) => (s || "?").replace(/^[@\s]+/, "").slice(0, 1).toUpperCase() || "?";
  const sigOf = (it) => [it.from, it.subject, it.preview, it.body, it.time, it.images.join("|")].join("\u0001");

  function playerOf(href) {
    try {
      const u = new URL(href);
      if (u.protocol !== "https:") return null;
      if (u.hostname === "www.youtube.com") {
        const id = u.searchParams.get("v") || (/^\/shorts\/([\w-]{6,})/.exec(u.pathname) || [])[1];
        if (id && /^[\w-]{6,}$/.test(id)) {
          if (location.hostname === "www.youtube.com") return { src: "https://www.youtube.com/watch?v=" + id, ratio: "16 / 9", ytPage: true };
          return { src: "https://www.youtube.com/embed/" + id + "?autoplay=1&mute=1&playsinline=1&rel=0&enablejsapi=1", ratio: "16 / 9", yt: true };
        }
      }
      if (u.hostname === "www.facebook.com") {
        const m = /^\/reel\/(\d+)/.exec(u.pathname) || /^\/(?:[^/]+\/)?videos\/(\d+)/.exec(u.pathname);
        const id = (m && m[1]) || (u.pathname.startsWith("/watch") && /^\d+$/.test(u.searchParams.get("v") || "") ? u.searchParams.get("v") : "");
        if (id) {
          const reel = u.pathname.startsWith("/reel/");
          const page = "https://www.facebook.com/" + (reel ? "reel/" : "watch/?v=") + id;
          return { src: "https://www.facebook.com/plugins/video.php?show_text=false&autoplay=true&mute=true&href=" + encodeURIComponent(page), ratio: reel ? "9 / 16" : "16 / 9", narrow: reel };
        }
      }
      if (u.hostname === "www.instagram.com") {
        const m = /^\/(p|reel)\/([\w-]+)\/?$/.exec(u.pathname);
        if (m) return { src: "https://www.instagram.com/" + m[1] + "/" + m[2] + "/embed/", ratio: "4 / 5", ig: true };
      }
    } catch {}
    return null;
  }

  const SAVED_KEY = "saved";
  const SAVED_MAX = 300;
  const saved = new Map();
  const savedListeners = new Set();
  const savedChanged = () => savedListeners.forEach((f) => f());
  function loadSaved(list) {
    saved.clear();
    for (const it of Array.isArray(list) ? list : []) if (it && it.key) saved.set(it.key, it);
    savedChanged();
  }
  try {
    chrome.storage.local.get(SAVED_KEY, (v) => loadSaved(v[SAVED_KEY]));
    chrome.storage.onChanged.addListener((c, area) => {
      if (area === "local" && c[SAVED_KEY]) loadSaved(c[SAVED_KEY].newValue);
    });
  } catch {}
  function toggleSaved(it) {
    if (saved.has(it.key)) saved.delete(it.key);
    else {
      const { key, href, from, subject, preview, time } = it;
      saved.set(key, { key, href, from, subject, preview, time, site: location.hostname, at: Date.now() });
    }
    const list = [...saved.values()].sort((a, b) => b.at - a.at).slice(0, SAVED_MAX);
    savedChanged();
    try {
      chrome.storage.local.set({ [SAVED_KEY]: list });
    } catch {}
  }
  const savedItems = () =>
    [...saved.values()].sort((a, b) => b.at - a.at).map((s) => ({ ...s, body: [s.preview, s.href].filter(Boolean).join("\n"), images: [] }));

  function zoom(src) {
    document.getElementById("ols-lightbox")?.remove();
    const box = el("div", { id: "ols-lightbox", role: "dialog" }, [el("img", { src, alt: "", referrerpolicy: "no-referrer" })]);
    const close = () => {
      box.remove();
      removeEventListener("keydown", onKey, true);
    };
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation();
      e.preventDefault();
      close();
    };
    box.addEventListener("click", close);
    addEventListener("keydown", onKey, true);
    (document.getElementById("ols-inbox") || document.body).append(box);
  }

  function ago(sec) {
    const m = Math.max(1, Math.round((Date.now() / 1000 - sec) / 60));
    const en = window.OfficeI18n.lang === "en";
    if (m < 60) return en ? m + "m ago" : m + " 分鐘前";
    if (m < 1440) return en ? Math.round(m / 60) + "h ago" : Math.round(m / 60) + " 小時前";
    return en ? Math.round(m / 1440) + "d ago" : Math.round(m / 1440) + " 天前";
  }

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
        el("div", { class: "ols-list-head" }, [el("span", { class: "ols-chk" }), el("span", { class: "ols-list-title", text: opts.title || t("焦點") }), count]),
        list
      ]),
      pane
    ]);

    let syncing = false;

    function showEmpty() {
      const text = syncing && !rows.size ? t("正在同步收件匣…") : opts.empty && !rows.size ? opts.empty : t("選取要讀取的項目");
      const cur = pane.firstChild;
      if (cur && pane.childNodes.length === 1 && cur.className === "ols-empty" && cur.textContent === text) return;
      pane.replaceChildren(el("div", { class: "ols-empty", text }));
    }

    function sync(on) {
      if (syncing === on) return;
      syncing = on;
      if (!selected) showEmpty();
    }

    let moreComments = null;
    let commentTimer = 0;
    let commentsPending = false;

    function commentsBox(it, loader, delay) {
      const body = el("div", { class: "ols-cbox-body", text: t("載入留言中…") });
      const box = el("div", { class: "ols-cbox" }, [el("div", { class: "ols-cbox-head", text: t("留言") }), body]);
      const key = it.key;
      commentsPending = true;
      commentTimer = setTimeout(async () => {
        try {
          const list = await (loader || (() => window.OfficeComments.load(it.href)))();
          if (selected !== key) return;
          commentsPending = false;
          body.replaceChildren();
          if (!list.length) {
            body.textContent = t("沒有留言");
            return;
          }
          let shown = 0;
          const chunk = () => {
            for (const c of list.slice(shown, shown + 12)) {
              const row = el("div", { class: "ols-cmt" }, [
                el("div", { class: "ols-cmt-head", text: [c.timeText ? c.author : "u/" + c.author, c.timeText || (c.time ? ago(c.time) : ""), c.score != null ? c.score + " \u25b2" : ""].filter(Boolean).join(" · ") })
              ]);
              row.style.marginLeft = c.depth * 16 + "px";
              for (const line of c.body.split("\n")) if (line.trim()) row.append(el("p", { text: line }));
              body.append(row);
            }
            shown = Math.min(list.length, shown + 12);
            moreComments = shown < list.length ? chunk : null;
          };
          chunk();
        } catch {
          if (selected !== key) return;
          commentsPending = false;
          body.textContent = t("無法載入留言");
        }
      }, delay == null ? 500 : delay);
      return box;
    }

    let current = null;

    function note(text) {
      pane.querySelector(".ols-note")?.remove();
      const n = el("div", { class: "ols-note", text });
      pane.querySelector(".ols-actions")?.after(n);
      setTimeout(() => n.remove(), 4000);
    }

    function copy(text) {
      try {
        return navigator.clipboard.writeText(text).then(() => true, () => false);
      } catch {
        return Promise.resolve(false);
      }
    }

    function reply(all) {
      const it = current;
      if (!it) return;
      pane.querySelector(".ols-compose")?.remove();
      const box = el("textarea", { class: "ols-compose-text", rows: "6", "aria-label": t("回覆") });
      const real = it.href && /^https:\/\//.test(it.href);
      const compose = el("div", { class: "ols-compose" }, [
        el("div", { class: "ols-compose-row", text: t("收件者：") + (it.from || t("(未知寄件者)")) + (all ? t("；其他收件者") : "") }),
        el("div", { class: "ols-compose-row", text: t("主旨：") + "RE: " + (it.subject || "") }),
        box,
        el("div", { class: "ols-compose-btns" }, [
          el("button", {
            class: "ols-open",
            text: t("傳送"),
            title: real ? t("複製內容並開啟原文，貼上即可回覆") : "",
            onclick: async () => {
              const text = box.value.trim();
              compose.remove();
              if (!real) return note(t("已傳送"));
              const ok = text ? await copy(text) : false;
              window.open(it.href, "_blank", "noopener");
              note(ok ? t("已複製回覆內容，在原文貼上即可送出") : t("已開啟原文"));
            }
          }),
          el("button", { class: "ols-tb", text: t("捨棄"), onclick: () => compose.remove() })
        ])
      ]);
      pane.querySelector(".ols-actions")?.after(compose);
      box.addEventListener("keydown", (e) => e.stopPropagation());
      box.focus();
    }

    async function forward() {
      const it = current;
      if (!it) return;
      if (!it.href) return note(t("已轉寄"));
      note((await copy(it.href)) ? t("已複製連結，可貼到任何地方轉寄") : it.href);
    }

    function actions(it) {
      current = it;
      const b = (text, fn) => el("button", { class: "ols-act", type: "button", text: t(text), onclick: fn });
      return el("div", { class: "ols-actions" }, [b("回覆", () => reply(false)), b("全部回覆", () => reply(true)), b("轉寄", forward)]);
    }

    if (cls !== "ols-saved") {
      const mine = () => root.isConnected && root.offsetParent !== null;
      document.addEventListener("ols-reply", () => mine() && reply(false));
      document.addEventListener("ols-forward", () => mine() && forward());
    }

    function renderPane(it) {
      clearTimeout(commentTimer);
      moreComments = null;
      commentsPending = false;
      const head = el("div", { class: "ols-read-head" }, [
        el("div", { class: "ols-avatar ols-avatar-lg", text: initial(it.from) }),
        el("div", { class: "ols-read-meta" }, [
          el("div", { class: "ols-read-from", text: it.from || t("(未知寄件者)") }),
          el("div", { class: "ols-read-time", text: it.time })
        ])
      ]);
      const body = el("div", { class: "ols-read-body" });
      for (const line of it.body.split("\n")) body.append(el("p", { text: line }));
      const top = [el("h1", { class: "ols-read-subject", text: it.subject || t("(無主旨)") })];
      if (it.href && /^https:\/\//.test(it.href)) {
        const on = saved.has(it.key);
        const star = el("button", {
          class: "ols-star" + (on ? " on" : ""),
          title: on ? t("取消收藏") : t("收藏"),
          "aria-pressed": String(on),
          text: on ? "\u2605" : "\u2606",
          onclick: () => {
            toggleSaved(it);
            const now = saved.has(it.key);
            star.classList.toggle("on", now);
            star.textContent = now ? "\u2605" : "\u2606";
            star.title = now ? t("取消收藏") : t("收藏");
            star.setAttribute("aria-pressed", String(now));
          }
        });
        top.unshift(star);
      }
      const parts = [el("div", { class: "ols-read-top" }, top), head, actions(it), body];
      const player = it.href ? playerOf(it.href) : null;
      if (it.images.length || player) {
        const imgs = el("div", { class: "ols-read-images" + (player ? " ols-playable" : "") });
        for (const src of it.images) {
          const im = el("img", { src, alt: "", referrerpolicy: "no-referrer" });
          if (!player) {
            im.style.cursor = "zoom-in";
            im.addEventListener("click", () => {
              const big = im.classList.toggle("zoomed");
              im.style.cursor = big ? "zoom-out" : "zoom-in";
              if (big) im.scrollIntoView({ block: "nearest", behavior: "smooth" });
            });
          }
          imgs.append(im);
        }
        if (player) {
          imgs.setAttribute("title", t("點一下播放"));
          imgs.append(el("span", { class: "ols-play-btn" }));
          imgs.addEventListener("click", () => {
            const frame = el("iframe", {
              class: "ols-player" + (player.ig ? " ols-player-ig" : "") + (player.narrow ? " ols-player-reel" : ""),
              src: player.src,
              allow: "autoplay; encrypted-media; picture-in-picture; fullscreen",
              allowfullscreen: "",
              style: "aspect-ratio:" + player.ratio
            });
            if (player.ytPage) {
              frame.addEventListener("load", () => {
                const d = frame.contentDocument;
                if (!d) return;
                const st = d.createElement("style");
                st.textContent = "html,body{overflow:hidden!important;background:#000!important}#masthead-container,ytd-masthead,tp-yt-app-drawer{display:none!important}#movie_player{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;z-index:2147483647!important}#movie_player video{width:100%!important;height:100%!important;left:0!important;top:0!important;object-fit:contain}";
                d.documentElement.append(st);
              });
            }
            if (!player.yt) {
              imgs.replaceWith(frame);
              return;
            }
            const sound = el("button", { class: "ols-unmute", type: "button", title: t("開啟聲音"), "aria-label": t("開啟聲音"), text: "\u{1F507}" });
            sound.addEventListener("click", () => {
              const send = (func, args) => frame.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "https://www.youtube.com");
              send("unMute", []);
              send("setVolume", [100]);
              sound.remove();
            });
            imgs.replaceWith(el("div", { class: "ols-player-wrap" }, [frame, sound]));
          });
        }
        parts.push(imgs);
      }
      if (opts.thread && location.hostname === "www.facebook.com" ? !it.key.startsWith("fake-") : opts.thread && it.href && /^https:\/\//.test(it.href) && /\/status\/\d+|\/post\/[\w-]+|\/posts\/|\/permalink|story_fbid|\/videos\//.test(it.href) && !window.OfficeComments?.supports(it.href) && it.href.split(/[?#]/)[0] !== location.href.split(/[?#]/)[0]) {
        const btn = el("button", { class: "ols-open ols-comments", text: t("查看留言") });
        btn.addEventListener("click", () => btn.replaceWith(commentsBox(it, () => opts.thread(it), 0)));
        parts.push(btn);
      }
      if (it.href && /^https:\/\//.test(it.href)) {
        parts.push(el("button", { class: "ols-open", text: t("在新分頁開啟"), onclick: () => window.open(it.href, "_blank", "noopener") }));
      }
      if (it.href && window.OfficeComments?.supports(it.href)) parts.push(commentsBox(it));
      pane.replaceChildren(...parts);
      pane.scrollTop = 0;
    }

    function select(key) {
      const r = rows.get(key);
      if (!r) return;
      if (selected !== key) opts.leave?.();
      if (selected && rows.get(selected)) rows.get(selected).node.classList.remove("selected");
      selected = key;
      read.add(key);
      r.node.classList.add("selected");
      r.node.classList.remove("unread");
      renderPane(r.item);
    }

    function fill(node, it) {
      const av = node.querySelector(".ols-avatar");
      av.textContent = initial(it.from);
      let h = 0;
      for (const ch of it.from || "?") h = (h * 31 + ch.charCodeAt(0)) % 360;
      av.style.background = `hsl(${h} 65% 85%)`;
      av.style.color = `hsl(${h} 45% 28%)`;
      node.querySelector(".ols-from").textContent = it.from || t("(未知寄件者)");
      node.querySelector(".ols-time").textContent = it.time;
      node.querySelector(".ols-subject-text").textContent = it.subject || t("(無主旨)");
      node.querySelector(".ols-clip").style.display = it.images.length ? "inline-block" : "none";
      node.querySelector(".ols-preview").textContent = it.preview;
      const th = node.querySelector(".ols-row-thumb");
      const src = it.images[0] && playerOf(it.href) ? it.images[0] : "";
      if (src && th.getAttribute("src") !== src) th.setAttribute("src", src);
      th.style.display = src ? "block" : "none";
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
          ]),
          el("img", { class: "ols-row-thumb", alt: "", loading: "lazy", referrerpolicy: "no-referrer" })
        ]
      );
      node.dataset.key = it.key;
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

    const PAGE = 40;
    const paged = cls === "ols-real";
    let limit = PAGE;
    let hidden = 0;
    let lastItems = [];
    function showMore() {
      if (!hidden) return false;
      limit += PAGE;
      update(lastItems);
      return true;
    }

    let update = function (items) {
      let prev = null;
      lastItems = items;
      hidden = 0;
      for (const it of items) {
        let r = rows.get(it.key);
        if (!r) {
          if (paged && rows.size >= limit) {
            hidden++;
            continue;
          }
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
      count.textContent = rows.size ? String(rows.size) + (hidden ? "+" : "") : "";
      if (!selected) showEmpty();
      if (!hidden) moreIfShort();
    };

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

    function step(dir) {
      const cur = selected && rows.get(selected)?.node;
      if (!cur) return;
      const next = dir > 0 ? cur.nextElementSibling : cur.previousElementSibling;
      if (next?.dataset.key) {
        select(next.dataset.key);
        next.scrollIntoView({ block: "nearest" });
      }
      if (dir > 0 && !next?.dataset.key && showMore()) {
        const again = cur.nextElementSibling;
        if (again?.dataset.key) select(again.dataset.key);
        return;
      }
      if (dir > 0 && opts.more) {
        let left = 0;
        for (let n = next; n && left < 4; n = n.nextElementSibling) left++;
        if (left < 4) maybeMore(false);
      }
    }

    let acc = 0;
    let lastWheel = 0;
    let lastNav = 0;
    let locked = false;
    pane.addEventListener(
      "wheel",
      (e) => {
        if (e.ctrlKey || !selected) return;
        const now = performance.now();
        if (locked) {
          const quiet = now - lastWheel > 150 && now - lastNav > 350;
          lastWheel = now;
          if (!quiet) return;
          locked = false;
        }
        if (now - lastWheel > 400) acc = 0;
        lastWheel = now;
        const atTop = pane.scrollTop <= 0;
        const atBottom = pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 2;
        if (commentsPending) {
          acc = 0;
          return;
        }
        if (e.deltaY > 0 && moreComments) {
          if (atBottom) moreComments();
          acc = 0;
          return;
        }
        if (e.deltaY > 0 && atBottom) acc = acc > 0 ? acc + e.deltaY : e.deltaY;
        else if (e.deltaY < 0 && atTop) acc = acc < 0 ? acc + e.deltaY : e.deltaY;
        else {
          acc = 0;
          return;
        }
        if (Math.abs(acc) < 60) return;
        const dir = acc > 0 ? 1 : -1;
        acc = 0;
        locked = true;
        lastNav = now;
        step(dir);
      },
      { passive: true }
    );

    pane.addEventListener(
      "scroll",
      () => {
        if (moreComments && pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 120) moreComments();
      },
      { passive: true }
    );

    list.addEventListener(
      "scroll",
      () => {
        if (list.scrollTop + list.clientHeight >= list.scrollHeight - 60) {
          stale = 0;
          if (!showMore() && opts.more) maybeMore(false);
        }
      },
      { passive: true }
    );

    function reset() {
      rows.clear();
      limit = PAGE;
      hidden = 0;
      lastItems = [];
      selected = null;
      list.replaceChildren();
      count.textContent = "";
      stale = 0;
      lastCount = 0;
      showEmpty();
    }

    if (cls === "ols-real") {
      document.addEventListener("ols-markread", () => {
        for (const [k, r] of rows) {
          read.add(k);
          r.node.classList.remove("unread");
        }
      });
      document.addEventListener("ols-delete", () => {
        const r = selected && rows.get(selected);
        if (!r) return;
        const next = r.node.nextElementSibling || r.node.previousElementSibling;
        r.node.remove();
        rows.delete(selected);
        selected = null;
        count.textContent = rows.size ? String(rows.size) : "";
        if (next?.dataset.key) select(next.dataset.key);
        else showEmpty();
      });
    }
    let query = "";
    function applyFilter() {
      const q = query.trim().toLowerCase();
      for (const r of rows.values()) r.node.style.display = !q || r.node.textContent.toLowerCase().includes(q) ? "" : "none";
    }
    if (cls === "ols-real") document.addEventListener("ols-search", (e) => { query = String(e.detail || ""); applyFilter(); });
    const baseUpdate = update;
    update = (items) => { baseUpdate(items); if (query) applyFilter(); };

    showEmpty();
    function replace(items) {
      const keep = selected;
      reset();
      update(items);
      if (keep && rows.has(keep)) select(keep);
    }

    return { root, update, reset, replace, sync, size: () => rows.size, top: () => list.scrollTo({ top: 0 }) };
  }

  function create(opts) {
    const real = view("ols-real", { open: opts.open, more: opts.more, thread: opts.thread, leave: opts.leave });
    const root = el("div", { id: "ols-inbox" }, [real.root]);
    let fake = null;
    const syncFake = () => {
      const boss = document.documentElement.classList.contains("ols-boss");
      if (boss && !fake) {
        fake = view("ols-fake", { open: opts.open });
        fake.update(window.OfficeI18n.lang === "en" ? FAKE_EN : FAKE);
        root.append(fake.root);
      } else if (!boss && fake) {
        fake.root.remove();
        fake = null;
      }
    };
    new MutationObserver(syncFake).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    syncFake();
    const keep = view("ols-saved", { title: t("收藏"), empty: t("還沒有收藏。讀信時按右上角的 \u2606 就會收進這裡。") });
    const refreshSaved = () => {
      keep.replace(savedItems());
      if (opts.onSaved) opts.onSaved(saved.size);
    };
    savedListeners.add(refreshSaved);
    refreshSaved();
    root.append(keep.root);
    return {
      root,
      update: real.update,
      reset: real.reset,
      sync: real.sync,
      size: real.size,
      top: real.top,
      savedCount: () => saved.size,
      showSaved: (on) => document.documentElement.classList.toggle("ols-show-saved", on),
      savedShown: () => document.documentElement.classList.contains("ols-show-saved")
    };
  }

  window.OfficeInbox = { create };
})();
