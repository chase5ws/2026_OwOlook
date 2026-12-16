async function badge() {
  const { enabled = true } = await chrome.storage.local.get("enabled");
  await chrome.action.setBadgeText({ text: enabled ? "" : "off" });
}

let lastToggle = 0;
async function toggle() {
  const now = Date.now();
  if (now - lastToggle < 400) return;
  lastToggle = now;
  const { enabled = true } = await chrome.storage.local.get("enabled");
  await chrome.storage.local.set({ enabled: !enabled });
}

chrome.commands.onCommand.addListener((cmd) => {
  if (cmd === "toggle-skin") toggle();
});
chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type === "toggle-skin") toggle();
});
chrome.storage.onChanged.addListener((changes) => {
  if ("enabled" in changes) badge();
});
chrome.runtime.onInstalled.addListener(badge);
chrome.runtime.onStartup.addListener(badge);
