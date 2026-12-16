const TEXT = {
  en: {
    skin: "Outlook look",
    dim: "Fade images",
    hint: "Alt+Shift+M toggles the skin; Esc is the boss key."
  },
  zh: {
    skin: "Outlook 外觀",
    dim: "圖片淡化",
    hint: "快捷鍵 Alt+Shift+M 可以一鍵開關；Esc 是老闆鍵。"
  }
};

const SITES = [
  { label: "Facebook", url: "https://www.facebook.com/" },
  { label: "Threads", url: "https://www.threads.com/" },
  { label: "Instagram", url: "https://www.instagram.com/" },
  { label: "YouTube", url: "https://www.youtube.com/" },
  { label: "X", url: "https://x.com/" },
  { label: "Reddit", url: "https://www.reddit.com/" },
  { label: "巴哈", en: "Bahamut", url: "https://www.gamer.com.tw/" },
  { label: "104", url: "https://www.104.com.tw/" },
  { label: "104 診療室", en: "104 Clinic", url: "https://resume-clinic.104.com.tw/" },
  { label: "蝦皮", en: "Shopee", url: "https://shopee.tw/", plain: true }
];

const skin = document.getElementById("skin");
const dim = document.getElementById("dim");
const sites = document.getElementById("sites");
const langButtons = document.querySelectorAll("button[data-lang]");
const flip = (b, on) => b.setAttribute("aria-checked", String(on));

function link(s, lang) {
  const a = document.createElement("a");
  a.href = s.url;
  if (s.plain) {
    a.className = "plain";
    a.title = lang === "zh" ? "只是捷徑，尚未套用 Outlook 外觀" : "Shortcut only, skin not applied";
  }
  a.textContent = lang === "zh" ? s.label : s.en || s.label;
  a.addEventListener("click", (e) => {
    e.preventDefault();
    chrome.tabs.create({ url: s.url });
  });
  return a;
}

function render(lang) {
  const t = TEXT[lang];
  document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
  document.getElementById("t-skin").textContent = t.skin;
  document.getElementById("t-dim").textContent = t.dim;
  document.getElementById("t-hint").textContent = t.hint;
  langButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  sites.replaceChildren(...SITES.map((x) => link(x, lang)));
}

chrome.storage.local.get(["enabled", "dimImages", "lang"], ({ enabled = true, dimImages = false, lang = navigator.language.startsWith("zh") ? "zh" : "en" }) => {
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
