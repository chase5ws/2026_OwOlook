const buttons = document.querySelectorAll("button[data-theme]");

function show({ enabled = true, theme = "gmail" }) {
  const current = enabled ? theme : "off";
  buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.theme === current)));
}

chrome.storage.local.get(["enabled", "theme"], show);

buttons.forEach((b) =>
  b.addEventListener("click", async () => {
    const pick = b.dataset.theme;
    const next = pick === "off" ? { enabled: false } : { enabled: true, theme: pick };
    await chrome.storage.local.set(next);
    show(await chrome.storage.local.get(["enabled", "theme"]));
  })
);
