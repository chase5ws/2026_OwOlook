const TEXT = {
  en: {
    skin: "Mail look on this browser",
    strength: "Strength",
    low: "Subtle → Strong",
    cover: "Hide it fast",
    mac1: "macOS update · 1 h",
    mac3: "macOS update · 3 h",
    win1: "Windows update · 1 h",
    win3: "Windows update · 3 h",
    boss: "Show a fake inbox",
    tip: "Press Esc on a page for the fake inbox, again to come back. Alt+Shift+M turns the look on or off.",
    sites: "Works on",
    needSite: "Open one of the sites below first, then try again."
  },
  zh: {
    skin: "整個瀏覽器套用郵件外觀",
    strength: "強度",
    low: "淡 → 濃",
    cover: "快速隱藏",
    mac1: "macOS 更新 · 1 小時",
    mac3: "macOS 更新 · 3 小時",
    win1: "Windows 更新 · 1 小時",
    win3: "Windows 更新 · 3 小時",
    boss: "顯示假收件匣",
    tip: "在網頁上按 Esc 顯示假收件匣，再按一次回來。Alt+Shift+M 開關外觀。",
    sites: "支援的網站",
    needSite: "請先打開下方任一網站，再試一次。"
  }
};

const SITES = [
  { label: "Facebook", url: "https://www.facebook.com/" },
  { label: "Instagram", url: "https://www.instagram.com/" },
  { label: "Threads", url: "https://www.threads.com/" },
  { label: "YouTube", url: "https://www.youtube.com/" },
  { label: "X", url: "https://x.com/" },
  { label: "Reddit", url: "https://www.reddit.com/" },
  { zh: true, label: "巴哈", en: "Bahamut", url: "https://www.gamer.com.tw/" },
  { zh: true, label: "104", url: "https://www.104.com.tw/" },
  { zh: true, label: "104 診療室", en: "104 Clinic", url: "https://resume-clinic.104.com.tw/" }
];

const $ = (id) => document.getElementById(id);
const flip = (b, on) => b.setAttribute("aria-checked", String(on));
let lang = "en";

function openTab(url) {
  chrome.tabs.create({ url });
}

function render() {
  const t = TEXT[lang];
  document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
  $("t-skin").textContent = t.skin;
  $("t-strength").textContent = t.strength;
  $("t-low").textContent = t.low;
  $("t-cover").textContent = t.cover;
  $("c-mac1").textContent = t.mac1;
  $("c-mac3").textContent = t.mac3;
  $("c-win1").textContent = t.win1;
  $("c-win3").textContent = t.win3;
  $("boss").textContent = t.boss;
  $("t-tip").textContent = t.tip;
  $("t-sites").textContent = t.sites;
  document.querySelectorAll("button[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  $("sites").replaceChildren(
    ...SITES.filter((s) => !s.zh || lang === "zh").map((s) => {
      const a = document.createElement("a");
      a.className = "btn";
      a.href = s.url;
      a.textContent = lang === "zh" ? s.label : s.en || s.label;
      a.addEventListener("click", (e) => {
        e.preventDefault();
        openTab(s.url);
      });
      return a;
    })
  );
}

async function send(message) {
  $("msg").textContent = "";
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    await chrome.tabs.sendMessage(tab.id, message);
    window.close();
  } catch {
    $("msg").textContent = TEXT[lang].needSite;
  }
}

chrome.storage.local.get(["enabled", "strength", "lang"], ({ enabled = true, strength = 70, lang: l }) => {
  lang = l === "zh" || l === "en" ? l : navigator.language.startsWith("zh") ? "zh" : "en";
  flip($("skin"), enabled);
  $("strength").value = strength;
  render();
});

$("skin").addEventListener("click", async () => {
  const next = $("skin").getAttribute("aria-checked") !== "true";
  await chrome.storage.local.set({ enabled: next });
  flip($("skin"), next);
});

$("strength").addEventListener("input", () => chrome.storage.local.set({ strength: Number($("strength").value) }));

document.querySelectorAll("button[data-lang]").forEach((b) =>
  b.addEventListener("click", async () => {
    lang = b.dataset.lang;
    await chrome.storage.local.set({ lang });
    render();
  })
);

document.querySelectorAll("button[data-cover]").forEach((b) => b.addEventListener("click", () => send({ ols: "disguise", id: b.dataset.cover })));
$("boss").addEventListener("click", () => send({ ols: "boss" }));

document.querySelectorAll("a[data-ext]").forEach((a) =>
  a.addEventListener("click", (e) => {
    e.preventDefault();
    openTab(a.href);
  })
);
