(() => {
  const SITES = {
    "www.facebook.com": "Facebook",
    "www.instagram.com": "Instagram",
    "www.threads.com": "Threads",
    "www.threads.net": "Threads",
    "www.youtube.com": "YouTube",
    "www.104.com.tw": "104",
    "x.com": "X",
    "twitter.com": "X",
    "www.reddit.com": "Reddit",
    "old.reddit.com": "Reddit"
  };
  const SLUG = { Facebook: "fb", Instagram: "ig", Threads: "th", YouTube: "yt", "104": "104", "巴哈姆特": "bh", X: "x", Reddit: "rd" };
  const host = location.hostname;
  const known = SITES[host] || (host.endsWith(".gamer.com.tw") || host === "gamer.com.tw" ? "巴哈姆特" : null);
  if (!known) return;
  const { register, setFolders, isOn, tameAccents, cover } = window.OfficeSkin;
  const ROOT = document.documentElement;
  const SITE_CLASS = "ols-site-" + SLUG[known];
  const HEADER_H = 48;
  const SIDE_W = 268;
  let inbox = null;
  const videoFull = () => !!document.fullscreenElement && document.fullscreenElement !== document.documentElement;

  const under = (prefix) => () => location.pathname.startsWith(prefix);
  const home = () => location.pathname === "/";
  const FOLDERS = {
    YouTube: [
      ["收件匣", "inbox", "/", home],
      ["訂閱內容", "folder", "/feed/subscriptions", under("/feed/subscriptions")],
      ["已讀", "folder", "/feed/history", under("/feed/history")],
      ["稍後閱讀", "flag", "/playlist?list=WL", () => location.pathname === "/playlist" && new URLSearchParams(location.search).get("list") === "WL"]
    ],
    Facebook: [
      ["動態", "inbox", "/", home],
      ["社團", "folder", "/groups/feed/", () => under("/groups")() && !groupId()],
      ["朋友", "folder", "/friends", under("/friends")],
      ["影片", "folder", "/watch/", under("/watch")],
      ["通知", "folder", "/notifications/", under("/notifications")],
      ["訊息", "folder", "/messages/", under("/messages")],
      ["已儲存", "flag", "/saved/", under("/saved")]
    ],
    Instagram: [
      ["收件匣", "inbox", "/", home],
      ["探索", "folder", "/explore/", under("/explore")],
      ["訊息", "folder", "/direct/inbox/", under("/direct")]
    ],
    Threads: [
      ["收件匣", "inbox", "/", home],
      ["搜尋", "folder", "/search", under("/search")],
      ["活動", "folder", "/activity", under("/activity")]
    ],
    "104": [
      ["收件匣", "inbox", "/jobs/search/", under("/jobs/search")],
      ["已儲存", "folder", "/jobs/main/save", under("/jobs/main/save")],
      ["應徵紀錄", "flag", "https://pda.104.com.tw/applyRecord", () => false]
    ],
    X: [
      ["首頁", "inbox", "/home", () => location.pathname === "/home" || home()],
      ["探索", "folder", "/explore", under("/explore")],
      ["通知", "folder", "/notifications", under("/notifications")],
      ["書籤", "flag", "/i/bookmarks", under("/i/bookmarks")]
    ],
    Reddit: [
      ["首頁", "inbox", "/", home],
      ["熱門", "folder", "/r/popular/", under("/r/popular")],
      ["全部", "folder", "/r/all/", under("/r/all")],
      ["已儲存", "flag", "/user/me/saved/", () => /\/saved\/?$/.test(location.pathname)]
    ],
    "巴哈姆特": [
      ["收件匣", "inbox", "https://www.gamer.com.tw/", () => host !== "forum.gamer.com.tw" && home()],
      ["哈啦區", "folder", "https://forum.gamer.com.tw/", () => host === "forum.gamer.com.tw"]
    ]
  };

  const LIST = {
    YouTube: () => ["/", "/feed/subscriptions", "/results"].includes(location.pathname),
    Facebook: () => home() || under("/groups/feed")() || under("/watch")() || !!groupId(),
    Instagram: home,
    Threads: home,
    "104": under("/jobs/search"),
    X: () => ["/", "/home", "/explore"].includes(location.pathname) || /\/status\/\d+/.test(location.pathname) || (/^\/[^/]+\/?$/.test(location.pathname) && !under("/i/")()),
    Reddit: () => home() || /\/comments\//.test(location.pathname) || /^\/r\/[^/]+\/?(hot|new|top|best|rising)?\/?$/.test(location.pathname) || under("/r/popular")() || under("/r/all")(),
    "巴哈姆特": () => (host === "forum.gamer.com.tw" ? home() || /^\/[BC]\.php/.test(location.pathname) : home())
  };
  const isList = LIST[known];

  const GROUP_PATH = /^\/groups\/([^/]+)\/?$/;
  const NOT_GROUP = new Set(["feed", "discover", "joins", "create", "notifications", "you", "search"]);
  const GROUPS_KEY = "ols-fb-groups";
  function groupId() {
    const m = /^\/groups\/([^/]+)/.exec(location.pathname);
    return m && !NOT_GROUP.has(m[1]) ? m[1] : "";
  }
  function loadGroups() {
    try {
      return JSON.parse(localStorage.getItem(GROUPS_KEY) || "[]");
    } catch {
      return [];
    }
  }
  let groups = known === "Facebook" ? loadGroups() : [];
  let groupsAt = 0;
  function collectGroups() {
    if (known !== "Facebook" || !under("/groups")() || performance.now() - groupsAt < 3000) return;
    groupsAt = performance.now();
    const found = [];
    const seen = new Set();
    for (const a of document.querySelectorAll('a[href*="/groups/"]')) {
      let u;
      try {
        u = new URL(a.href);
      } catch {
        continue;
      }
      const m = GROUP_PATH.exec(u.pathname);
      const name = (a.textContent || "").replace(/\s+/g, " ").trim();
      if (!m || NOT_GROUP.has(m[1]) || seen.has(m[1]) || name.length < 4 || name.length > 80) continue;
      seen.add(m[1]);
      found.push({ id: m[1], name: name.replace(/上次動態.*$|Last active.*$/i, "").trim() || name });
      if (found.length >= 15) break;
    }
    if (found.length < 2 || JSON.stringify(found) === JSON.stringify(groups)) return;
    groups = found;
    try {
      localStorage.setItem(GROUPS_KEY, JSON.stringify(found));
    } catch {}
  }

  function folders() {
    const showing = !!inbox?.savedShown();
    const list = FOLDERS[known].map(([name, icon, url, active]) => {
      const on = !showing && active();
      return {
        name,
        icon,
        active: on,
        onclick: () => {
          if (showing && active()) {
            inbox.showSaved(false);
            return folders();
          }
          on ? inbox?.top() : location.assign(url);
        },
        onrefresh: on ? () => location.reload() : null
      };
    });
    if (known === "Facebook") {
      collectGroups();
      const at = list.findIndex((f) => f.name === "社團") + 1;
      const gid = groupId();
      const subs = groups.map((g) => {
        const on = !showing && gid === g.id;
        return {
          name: g.name,
          icon: "folder",
          sub: true,
          active: on,
          onclick: () => (on ? inbox?.top() : location.assign("/groups/" + encodeURIComponent(g.id) + "/")),
          onrefresh: on ? () => location.reload() : null
        };
      });
      list.splice(at, 0, ...subs);
    }
    list.push({
      name: "收藏",
      icon: "flag",
      count: inbox?.savedCount() || 0,
      active: showing,
      onclick: () => {
        ensureInbox();
        inbox.showSaved(true);
        folders();
      }
    });
    setFolders(list);
  }

  const shifted = new Map();

  function restore(e) {
    const saved = shifted.get(e);
    if (!saved) return;
    for (const [prop, s] of Object.entries(saved)) {
      if (e.style.getPropertyValue(prop) !== s.applied) continue;
      if (s.value) e.style.setProperty(prop, s.value, s.priority);
      else e.style.removeProperty(prop);
    }
    shifted.delete(e);
  }

  function restoreShifts() {
    for (const e of [...shifted.keys()]) restore(e);
  }

  function set(e, props) {
    const saved = {};
    for (const [prop, v] of Object.entries(props)) {
      const s = { value: e.style.getPropertyValue(prop), priority: e.style.getPropertyPriority(prop) };
      e.style.setProperty(prop, v, "important");
      s.applied = e.style.getPropertyValue(prop);
      saved[prop] = s;
    }
    shifted.set(e, saved);
  }

  function untouched(e) {
    return Object.entries(shifted.get(e)).every(([prop, s]) => e.style.getPropertyValue(prop) === s.applied);
  }

  function inScroller(e) {
    for (let n = e.parentElement; n && n !== document.body && n !== ROOT; n = n.parentElement) {
      if (/auto|scroll|hidden/.test(getComputedStyle(n).overflowY)) return true;
    }
    return false;
  }

  function shiftFixed(e, cs, fixed = true) {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height || r.right <= 0 || r.bottom <= 0 || r.top >= innerHeight || cs.visibility === "hidden") return;
    const viewW = ROOT.clientWidth;
    const props = {};
    if (r.top < HEADER_H) {
      const top = (parseFloat(cs.top) || 0) + HEADER_H;
      props.top = top + "px";
      if (fixed && r.bottom >= innerHeight - 1 && r.height > innerHeight / 2) {
        props.height = `calc(100% - ${r.top + HEADER_H}px)`;
        props["min-height"] = "0";
      }
    }
    if (r.left < SIDE_W) {
      props.left = (parseFloat(cs.left) || 0) + SIDE_W + "px";
      if (Math.abs(viewW - r.right) <= 1) {
        props.width = `calc(100% - ${r.left + SIDE_W}px)`;
        props["min-width"] = "0";
      }
    }
    if (Object.keys(props).length) set(e, props);
  }

  function shiftSticky(e, cs) {
    const top = parseFloat(cs.top);
    if (top < HEADER_H && !inScroller(e)) set(e, { top: top + HEADER_H + "px" });
  }

  let topRow = [];
  let sideNav = null;

  function scan() {
    topRow = [];
    sideNav = null;
    if (videoFull()) return restoreShifts();
    for (const e of shifted.keys()) if (!e.isConnected) shifted.delete(e);
    const w = innerWidth, h = innerHeight;
    for (const e of document.body.querySelectorAll("*")) {
      if ((e.getAttribute("id") || "").startsWith("ols-") || e.closest("#ols-header,#ols-rail,#ols-folders,#ols-inbox")) continue;
      let cs = getComputedStyle(e);
      const pos = cs.position;
      const abs = pos === "absolute" && e.parentElement === document.body;
      if (pos !== "fixed" && pos !== "sticky" && !abs) {
        restore(e);
        continue;
      }
      if (shifted.has(e) && !untouched(e)) {
        restore(e);
        cs = getComputedStyle(e);
      }
      if (!shifted.has(e)) {
        if (pos === "fixed" || abs) shiftFixed(e, cs, !abs);
        else shiftSticky(e, cs);
      }
      const r = e.getBoundingClientRect();
      const moved = shifted.get(e) || {};
      const top = r.top - (moved.top ? HEADER_H : 0);
      const left = r.left - (moved.left ? SIDE_W : 0);
      const width = r.width + (moved.width ? SIDE_W : 0);
      if (top <= 2 && r.height >= 30 && r.height <= 90) topRow.push({ e, wide: width > w * 0.6 });
      if (left <= 2 && r.height > h * 0.6 && r.width >= 48 && r.width <= 360) sideNav = sideNav || e;
    }
  }

  function mark(n, cls) {
    document.querySelectorAll("." + cls).forEach((o) => o !== n && o.classList.remove(cls));
    if (n && !n.classList.contains(cls)) n.classList.add(cls);
  }

  function findLogo(scope) {
    if (!scope || document.querySelector(".ols-logo")) return;
    const s = scope.getBoundingClientRect();
    const a = [...scope.querySelectorAll("a")].find((x) => {
      const r = x.getBoundingClientRect();
      return r.width > 20 && r.x - s.x < 140 && r.y - s.y < 90 && x.querySelector("svg, img, yt-icon");
    });
    if (a) a.classList.add("ols-logo");
  }

  let removedFbDark = false;
  let removedYtDark = false;

  function forceLight() {
    if (!ROOT.classList.contains("ols-on")) ROOT.classList.add("ols-on");
    if (!ROOT.classList.contains("ols-social")) ROOT.classList.add("ols-social");
    if (!ROOT.classList.contains(SITE_CLASS)) ROOT.classList.add(SITE_CLASS);
    if (known === "Facebook" && ROOT.classList.contains("__fb-dark-mode")) {
      removedFbDark = true;
      ROOT.classList.remove("__fb-dark-mode");
    }
    if (known === "YouTube" && ROOT.hasAttribute("dark")) {
      removedYtDark = true;
      ROOT.removeAttribute("dark");
    }
  }

  function restoreTheme() {
    if (removedFbDark) ROOT.classList.add("__fb-dark-mode");
    if (removedYtDark) ROOT.setAttribute("dark", "");
    removedFbDark = removedYtDark = false;
  }

  let last = 0;
  let timer = 0;

  const PARSER = { Facebook: "facebook", Instagram: "instagram", Threads: "threads", YouTube: "youtube", "104": "job104", "巴哈姆特": "bahamut", X: "x", Reddit: "reddit" };
  const parse = window.OfficeParsers?.[PARSER[known]];
  const PENDING_MS = 2500;
  const SYNC_MS = 8000;
  const NATIVE = new Set(["X", "Reddit", "104", "巴哈姆特", "Threads", "Instagram", "YouTube", "Facebook"]);
  const AUTH = /\/(login|accounts|challenge|checkpoint|verify|auth|signin|two_step|recover|i\/flow)/i;
  let mode = "pending";
  let pageUrl = location.href;
  let pendingSince = performance.now();
  let lastTick = 0;
  let lastParse = 0;
  let parseCost = 0;

  let threadMode = false;
  let listUrl = "";
  let threadAt = 0;
  const pathOf = (h) => {
    try {
      const u = new URL(h, location.href);
      const keep = ["story_fbid", "id", "fbid", "v"].filter((k) => u.searchParams.has(k));
      return u.pathname + (keep.length ? "?" + keep.map((k) => k + "=" + u.searchParams.get(k)).join("&") : "");
    } catch {
      return "";
    }
  };
  const threadParse = () => (known === "Facebook" ? window.OfficeParsers.facebookComments : parse);
  const waitFor = (fn, ms, step) =>
    new Promise((res) => {
      const t0 = performance.now();
      const id = setInterval(() => {
        let v = null;
        try {
          v = fn();
        } catch {}
        if (v || performance.now() - t0 > ms) {
          clearInterval(id);
          res(v || null);
        }
      }, step);
    });

  async function leaveThread() {
    if (!threadMode) return;
    if (location.href !== listUrl) {
      history.back();
      await waitFor(() => location.href === listUrl, 3000, 150);
    }
    threadMode = false;
    pageUrl = location.href;
    window.OfficeSkin.hold(false);
  }

  function fbPostBox(it) {
    const probe = (it.body || "").split("\n").find((l) => l.length >= 6) || "";
    if (!probe) return null;
    const boxes = [...document.querySelectorAll('[role="article"][aria-posinset], [data-pagelet^="FeedUnit"], [data-ad-rendering-role="profile_name"]')].map((n) => {
      let b = n;
      if (n.matches('[data-ad-rendering-role="profile_name"]')) while (b && !b.querySelector('[data-ad-rendering-role="comment_button"]')) b = b.parentElement;
      return b;
    });
    return boxes.find((b) => b && !b.closest("[id^='ols-']") && (b.textContent || "").includes(probe.slice(0, 40))) || null;
  }

  function fbCommentTrigger(box) {
    const COUNT = /^(\d[\d,.]*\s*(萬|K|M)?\s*(則留言|comments?)|留言\s*\d[\d,.]*|\d[\d,.]*\s*則回覆)$/i;
    for (const n of box.querySelectorAll('[role="button"][aria-label]')) {
      if (/\d[\d,.]*\s*(萬|K|M)?\s*(則留言|comments?)/i.test(n.getAttribute("aria-label"))) return n;
    }
    for (const n of box.querySelectorAll('[role="button"], a, span')) {
      if (n.children.length > 2) continue;
      if (COUNT.test((n.textContent || "").trim())) return n.closest('[role="button"], a') || n;
    }
    const cb = box.querySelector('[data-ad-rendering-role="comment_button"]');
    const btn = cb && cb.closest('[role="button"]');
    return btn && !btn.closest("a[href]") ? btn : null;
  }

  async function fbFindBox(it) {
    const hit = fbPostBox(it);
    if (hit) return hit;
    const se = document.scrollingElement || ROOT;
    const back = se.scrollTop;
    const step = Math.max(300, innerHeight * 0.8);
    for (let y = 0; y < se.scrollHeight; y += step) {
      se.scrollTop = y;
      const b = await waitFor(() => fbPostBox(it), 450, 150);
      if (b) return b;
    }
    se.scrollTop = back;
    return null;
  }

  async function fbThread(it) {
    threadMode = true;
    threadAt = performance.now();
    listUrl = location.href;
    window.OfficeSkin.hold(true);
    const se = document.scrollingElement || ROOT;
    const back = se.scrollTop;
    const box = await fbFindBox(it);
    const trig = box && fbCommentTrigger(box);
    if (!trig) {
      se.scrollTop = back;
      threadMode = false;
      window.OfficeSkin.hold(false);
      throw new Error("no trigger");
    }
    const C = window.OfficeParsers.facebookComments;
    const dialogs = () => [...document.querySelectorAll('[role="dialog"]')].filter((d) => !d.closest("[id^='ols-']"));
    const before = new Set(dialogs());
    let found = null;
    try {
      trig.click();
      found = await waitFor(() => {
        for (const d of dialogs()) if (!before.has(d) && C(d, location.href).length) return d;
        return C(box, location.href).length ? box : null;
      }, 8000, 400);
      if (found) await waitFor(() => false, 1200, 400);
      return found ? C(found, location.href).filter((x) => x.key !== it.key).map((x) => ({ author: x.from, body: x.body, depth: 0, timeText: x.time })) : [];
    } finally {
      for (const d of dialogs()) {
        if (before.has(d)) continue;
        const close = d.querySelector('[aria-label="關閉"], [aria-label="Close"]');
        if (close) close.click();
      }
      await waitFor(() => location.href === listUrl, 1500, 100);
      if (location.href !== listUrl) {
        history.back();
        await waitFor(() => location.href === listUrl, 3000, 150);
      }
      se.scrollTop = back;
      threadMode = false;
      pageUrl = location.href;
      window.OfficeSkin.hold(false);
    }
  }

  async function openThread(it) {
    if (threadMode || !parse) throw new Error("busy");
    if (known === "Facebook") return fbThread(it);
    const want = pathOf(it.href);
    const a = [...document.body.querySelectorAll("a[href]")].find((x) => !x.closest("#ols-inbox,#ols-header,#ols-ribbon,#ols-folders") && pathOf(x.getAttribute("href")) === want);
    if (!a) throw new Error("no link");
    threadMode = true;
    threadAt = performance.now();
    listUrl = location.href;
    window.OfficeSkin.hold(true);
    a.click();
    const ok = await waitFor(() => pathOf(location.href) === want && threadParse()(document, location.href).length > 0, 8000, 400);
    if (!ok) {
      await leaveThread();
      throw new Error("timeout");
    }
    await waitFor(() => false, 1500, 500);
    const items = threadParse()(document, location.href).filter((x) => x.key !== it.key);
    return items.map((x) => ({ author: x.from, body: x.body, depth: 0, timeText: x.time }));
  }

  function ensureInbox() {
    if (!inbox) {
      inbox = window.OfficeInbox.create({
        open: (href) => location.assign(href),
        onSaved: () => folders(),
        thread: openThread,
        leave: leaveThread,
        more: () => {
          if (!threadMode) scrollTo(0, (document.scrollingElement || ROOT).scrollHeight);
        }
      });
    }
    if (document.body && !inbox.root.isConnected) document.body.append(inbox.root);
  }

  function setMode(m) {
    if (mode === m) return;
    mode = m;
    ROOT.classList.remove("ols-boot");
    ROOT.classList.toggle("ols-inbox", m === "inbox");
    const nat = m === "frame" && NATIVE.has(known);
    ROOT.classList.toggle("ols-native", nat);
    if (nat) restoreShifts();
    if (m === "inbox") restoreShifts();
    else schedule();
  }

  function tick() {
    if (!isOn() || !document.body || !parse) return;
    if (threadMode) {
      if (location.href === listUrl && performance.now() - threadAt > 3000) {
        threadMode = false;
        window.OfficeSkin.hold(false);
      }
      pageUrl = location.href;
      return;
    }
    lastTick = performance.now();
    ensureInbox();
    if (location.href !== pageUrl) {
      pageUrl = location.href;
      inbox.showSaved(false);
      cover();
      inbox.reset();
      mode = "pending";
      ROOT.classList.remove("ols-inbox", "ols-native");
      pendingSince = performance.now();
    }
    if (document.hidden) return;
    if (mode === "inbox" && performance.now() - lastParse < Math.max(1500, parseCost * 8)) return;
    let items = [];
    if (AUTH.test(location.pathname)) {
      setMode("frame");
      return;
    }
    if (!videoFull()) {
      const t0 = performance.now();
      try {
        items = parse(document, location.href);
      } catch {
        items = [];
      }
      lastParse = performance.now();
      parseCost = lastParse - t0;
    }
    if (items.length) {
      setMode("inbox");
      inbox.sync(false);
      inbox.update(items);
    } else if (!videoFull() && isList() && performance.now() - pendingSince < SYNC_MS) {
      setMode("inbox");
      inbox.sync(true);
    } else if (mode === "pending" && performance.now() - pendingSince < PENDING_MS) {
      return;
    } else if (mode !== "inbox" || videoFull() || !inbox.size()) {
      setMode("frame");
    }
  }

  function layout() {
    clearTimeout(timer);
    timer = 0;
    if (!isOn() || !document.body || mode === "inbox" || ROOT.classList.contains("ols-native")) return;
    last = performance.now();
    scan();
    const top = topRow.find((t) => t.wide)?.e;
    mark(top, "ols-topbar");
    mark(top ? null : sideNav, "ols-sidenav");
    for (const t of topRow) findLogo(t.e);
    findLogo(sideNav);
  }

  function schedule() {
    if (!isOn()) return;
    const wait = 500 - (performance.now() - last);
    if (wait <= 0) layout();
    else if (!timer) timer = setTimeout(layout, wait);
  }

  function remember(on) {
    try {
      localStorage.setItem("ols-on", on ? "1" : "0");
    } catch {}
  }

  function refresh() {
    if (!isOn()) return;
    remember(true);
    dim(dimOn);
    forceLight();
    folders();
    if (performance.now() - lastTick > 1000) tick();
    schedule();
    if (mode !== "inbox" && !ROOT.classList.contains("ols-native")) tameAccents(document.body, { hues: [[340, 360], [0, 50]], textOnly: true });
  }

  function restoreAll() {
    clearTimeout(timer);
    timer = 0;
    last = 0;
    remember(false);
    restoreShifts();
    restoreTheme();
    mode = "pending";
    ROOT.classList.remove("ols-inbox", "ols-boot", "ols-boss", "ols-dim", "ols-native", "ols-show-saved");
    inbox?.root.remove();
    inbox = null;
  }

  let dimOn = false;

  function dim(on) {
    ROOT.classList.toggle("ols-dim", on && isOn());
  }

  chrome.storage.local.get("dimImages", (v) => {
    dimOn = v.dimImages === true;
    dim(dimOn);
  });
  chrome.storage.onChanged.addListener((c) => {
    if (!("dimImages" in c)) return;
    dimOn = c.dimImages.newValue === true;
    dim(dimOn);
  });

  addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "Escape" || e.isComposing || !isOn()) return;
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      ensureInbox();
      ROOT.classList.toggle("ols-boss");
    },
    true
  );

  setInterval(() => {
    if (isOn() && ROOT.classList.contains("ols-inbox")) for (const d of document.querySelectorAll("dialog[open]")) if (!d.closest("[id^='ols-']") && d.matches(":modal")) d.close();
    if (isOn() && performance.now() - lastTick > 700) tick();
  }, 800);

  function relayout() {
    if (!isOn()) return;
    restoreShifts();
    schedule();
  }

  let lightTimer = 0;
  new MutationObserver(() => {
    if (lightTimer) return;
    lightTimer = setTimeout(() => {
      lightTimer = 0;
      if (isOn()) forceLight();
    }, 200);
  }).observe(ROOT, { attributes: true, attributeFilter: ["class", "dark"] });
  addEventListener("resize", relayout);
  addEventListener("scroll", schedule, { passive: true });
  document.addEventListener("fullscreenchange", relayout);

  ROOT.classList.add("ols-social", SITE_CLASS);
  register({ frame: true, refresh, restore: restoreAll, onNew: () => location.assign(FOLDERS[known][0][2]) });
})();
