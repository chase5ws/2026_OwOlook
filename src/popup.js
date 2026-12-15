const TEXT = {
  en: {
    skin: "Outlook look",
    dim: "Fade images",
    hint: "Alt+Shift+M toggles the skin; Esc is the boss key.",
    saved: "Saved",
    none: "Nothing saved yet. Press \u2606 while reading.",
    remove: "Remove"
  },
  zh: {
    skin: "Outlook 外觀",
    dim: "圖片淡化",
    hint: "快捷鍵 Alt+Shift+M 可以一鍵開關；Esc 是老闆鍵。",
    saved: "收藏",
    none: "還沒有收藏。讀信時按右上角的 \u2606。",
    remove: "移除"
  }
};

const SITES = [
  { label: "Facebook", url: "https://www.facebook.com/" },
  { label: "Threads", url: "https://www.threads.com/" },
  { label: "Instagram", url: "https://www.instagram.com/" },
  { label: "YouTube", url: "https://www.youtube.com/" },
  { label: "X", url: "https://x.com/" },
  { label: "Reddit", url: "https://www.reddit.com/" },
  { label: "巴哈", url: "https://www.gamer.com.tw/", zh: true },
  { label: "104", url: "https://www.104.com.tw/", zh: true },
  { label: "104 診療室", url: "https://resume-clinic.104.com.tw/", zh: true },
  { label: "蝦皮", url: "https://shopee.tw/", zh: true }
];

const skin = document.getElementById("skin");
const dim = document.getElementById("dim");
const sites = document.getElementById("sites");
const langButtons = document.querySelectorAll("button[data-lang]");
const flip = (b, on) => b.setAttribute("aria-checked", String(on));

function link(s) {
  const a = document.createElement("a");
  a.href = s.url;
  a.textContent = s.label;
  a.addEventListener("click", (e) => {
    e.preventDefault();
    chrome.tabs.create({ url: s.url });
  });
  return a;
}

function sep() {
  const o = document.createElement("span");
  o.className = "sep";
  o.textContent = "·";
  return o;
}

let curLang = "en";
let savedList = [];
const savedBox = document.getElementById("saved");

function renderSaved() {
  const t = TEXT[curLang];
  const head = document.createElement("div");
  head.className = "saved-head";
  head.textContent = savedList.length ? t.saved + " (" + savedList.length + ")" : t.saved;
  const ul = document.createElement("ul");
  if (!savedList.length) {
    const li = document.createElement("li");
    li.className = "saved-none";
    li.textContent = t.none;
    ul.append(li);
  }
  for (const it of savedList) {
    if (!/^https:\/\//.test(it.href || "")) continue;
    const li = document.createElement("li");
    const a = link({ label: it.subject || it.from || it.href, url: it.href });
    a.title = [it.from, it.site].filter(Boolean).join(" · ");
    const x = document.createElement("button");
    x.className = "saved-x";
    x.textContent = "\u00d7";
    x.title = t.remove;
    x.setAttribute("aria-label", t.remove);
    x.addEventListener("click", () => {
      savedList = savedList.filter((s) => s.key !== it.key);
      chrome.storage.local.set({ saved: savedList });
      renderSaved();
    });
    li.append(a, x);
    ul.append(li);
  }
  savedBox.replaceChildren(head, ul);
}

function render(lang) {
  curLang = lang;
  renderSaved();
  const t = TEXT[lang];
  document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
  document.getElementById("t-skin").textContent = t.skin;
  document.getElementById("t-dim").textContent = t.dim;
  document.getElementById("t-hint").textContent = t.hint;
  langButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  const nodes = [];
  for (const s of SITES.filter((x) => !x.zh || lang === "zh")) {
    if (nodes.length) nodes.push(sep());
    nodes.push(link(s));
  }
  sites.replaceChildren(...nodes);
}

chrome.storage.local.get(["enabled", "dimImages", "lang", "saved"], ({ enabled = true, dimImages = true, lang = navigator.language.startsWith("zh") ? "zh" : "en", saved = [] }) => {
  savedList = Array.isArray(saved) ? saved.slice().sort((a, b) => (b.at || 0) - (a.at || 0)) : [];
  flip(skin, enabled);
  flip(dim, dimImages);
  render(lang === "zh" ? "zh" : "en");
});

skin.addEventListener("click", async () => {
  const next = skin.getAttribute("aria-checked") !== "true";
  await chrome.storage.local.set({ enabled: next });
  flip(skin, next);
});

dim.addEventListener("click", async () => {
  const next = dim.getAttribute("aria-checked") !== "true";
  await chrome.storage.local.set({ dimImages: next });
  flip(dim, next);
});

langButtons.forEach((b) =>
  b.addEventListener("click", async () => {
    await chrome.storage.local.set({ lang: b.dataset.lang });
    render(b.dataset.lang);
  })
);
