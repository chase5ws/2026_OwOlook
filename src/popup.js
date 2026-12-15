const buttons = document.querySelectorAll("button[data-on]");

function show({ enabled = true }) {
  buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.on === String(enabled))));
}

chrome.storage.local.get("enabled", show);

const dim = document.getElementById("dim");

chrome.storage.local.get("dimImages", ({ dimImages = true }) => dim.setAttribute("aria-pressed", String(dimImages)));

dim.addEventListener("click", async () => {
  const next = dim.getAttribute("aria-pressed") !== "true";
  await chrome.storage.local.set({ dimImages: next });
  dim.setAttribute("aria-pressed", String(next));
});

buttons.forEach((b) =>
  b.addEventListener("click", async () => {
    await chrome.storage.local.set({ enabled: b.dataset.on === "true" });
    show(await chrome.storage.local.get("enabled"));
  })
);
