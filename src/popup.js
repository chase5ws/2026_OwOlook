const TEXT = {
  en: {
    skin: "OwOlook style",
    hint: "Alt+Shift+M toggles the skin; Esc is the boss key.",
    author: "Author",
    saved: "Saved",
    none: "Nothing saved yet. Press \u2606 while reading.",
    remove: "Remove"
  },
  zh: {
    skin: "OwOlook 外觀",
    hint: "快捷鍵 Alt+Shift+M 可以一鍵開關；Esc 是老闆鍵。",
    author: "作者",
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
  { zh: true, label: "巴哈", en: "Bahamut", url: "https://www.gamer.com.tw/" },
  { zh: true, label: "104", url: "https://www.104.com.tw/" },
  { zh: true, label: "104 診療室", en: "104 Clinic", url: "https://resume-clinic.104.com.tw/" }
];

const skin = document.getElementById("skin");
const sites = document.getElementById("sites");
const langButtons = document.querySelectorAll("button[data-lang]");
const flip = (b, on) => b.setAttribute("aria-checked", String(on));

function link(s, lang) {
  const a = document.createElement("a");
  a.href = s.url;
  if (s.plain) {
    a.className = "plain";
    a.title = lang === "zh" ? "只是捷徑，尚未套用 OwOlook 外觀" : "Shortcut only, skin not applied";
  }
  a.textContent = lang === "zh" ? s.label : s.en || s.label;
  a.addEventListener("click", (e) => {
    e.preventDefault();
    chrome.tabs.create({ url: s.url });
  });
  return a;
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
  document.getElementById("t-hint").textContent = t.hint;
  document.getElementById("t-author").textContent = t.author;
  langButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  sites.replaceChildren(...SITES.filter((x) => !x.zh || lang === "zh").map((x) => link(x, lang)));
}

chrome.storage.local.get(["enabled", "lang", "saved"], ({ enabled = true, lang = navigator.language.startsWith("zh") ? "zh" : "en", saved = [] }) => {
  savedList = Array.isArray(saved) ? saved.slice().sort((a, b) => (b.at || 0) - (a.at || 0)) : [];
  flip(skin, enabled);
  render(lang === "zh" ? "zh" : "en");
});

skin.addEventListener("click", async () => {
  const next = skin.getAttribute("aria-checked") !== "true";
  await chrome.storage.local.set({ enabled: next });
  flip(skin, next);
});

langButtons.forEach((b) =>
  b.addEventListener("click", async () => {
    await chrome.storage.local.set({ lang: b.dataset.lang });
    render(b.dataset.lang);
  })
);

document.querySelectorAll("a[data-ext]").forEach((a) =>
  a.addEventListener("click", (e) => {
    e.preventDefault();
    chrome.tabs.create({ url: a.href });
  })
);

const mf = chrome.runtime.getManifest();
document.getElementById("ver").textContent = "v" + mf.version + (mf.version_name ? " \u00b7 " + mf.version_name : "");
