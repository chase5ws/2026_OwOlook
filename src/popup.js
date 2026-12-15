const buttons = document.querySelectorAll("button[data-on]");

function show({ enabled = true }) {
  buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.on === String(enabled))));
}

chrome.storage.local.get("enabled", show);

buttons.forEach((b) =>
  b.addEventListener("click", async () => {
    await chrome.storage.local.set({ enabled: b.dataset.on === "true" });
    show(await chrome.storage.local.get("enabled"));
  })
);
