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
  { label: "巴哈", url: "https://www.gamer.com.tw/", zh: true },
  { label: "104", url: "https://www.104.com.tw/", zh: true },
  { label: "104 診療室", url: "https://resume-clinic.104.com.tw/", zh: true },
  { label: "蝦皮", url: "https://shopee.tw/", zh: true }
];
const MAIL = { label: "Mail", url: "https://outlook.live.com/mail/" };

const skin = document.getElementById("skin");
const dim = document.getElementById("dim");
const sites = document.getElementById("sites");
const mail = document.getElementById("mail");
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

function render(lang) {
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
  mail.replaceChildren(link(MAIL));
}

chrome.storage.local.get(["enabled", "dimImages", "lang"], ({ enabled = true, dimImages = true, lang = "en" }) => {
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
