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
  { id: "fb", label: "Facebook", mark: "f", color: "#1877f2", url: "https://www.facebook.com/" },
  { id: "th", label: "Threads", mark: "@", color: "#101010", url: "https://www.threads.com/" },
  { id: "ig", label: "Instagram", mark: "IG", color: "linear-gradient(45deg,#f09433,#dc2743 55%,#bc1888)", url: "https://www.instagram.com/" },
  { id: "yt", label: "YouTube", mark: "play", color: "#e62117", url: "https://www.youtube.com/" },
  { id: "bh", label: "巴哈姆特", mark: "巴", color: "#00a0b0", url: "https://www.gamer.com.tw/", zh: true },
  { id: "104", label: "104", mark: "104", color: "#f37021", url: "https://www.104.com.tw/", zh: true },
  { id: "104c", label: "104 診療室", mark: "診", color: "#2f7d5b", url: "https://resume-clinic.104.com.tw/", zh: true }
];

const skin = document.getElementById("skin");
const dim = document.getElementById("dim");
const sites = document.getElementById("sites");
const langButtons = document.querySelectorAll("button[data-lang]");
const flip = (b, on) => b.setAttribute("aria-checked", String(on));

function badge(s) {
  const b = document.createElement("button");
  b.className = "site";
  b.title = s.label;
  b.setAttribute("aria-label", s.label);
  b.style.background = s.color;
  if (s.mark === "play") {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    const p = document.createElementNS(ns, "path");
    p.setAttribute("d", "M8 5v14l11-7z");
    svg.append(p);
    b.append(svg);
  } else {
    b.textContent = s.mark;
    if (s.mark.length > 2) b.style.fontSize = "11px";
  }
  b.addEventListener("click", () => chrome.tabs.create({ url: s.url }));
  return b;
}

function render(lang) {
  const t = TEXT[lang];
  document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
  document.getElementById("t-skin").textContent = t.skin;
  document.getElementById("t-dim").textContent = t.dim;
  document.getElementById("t-hint").textContent = t.hint;
  langButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  sites.replaceChildren(...SITES.filter((s) => !s.zh || lang === "zh").map(badge));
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
