async function badge() {
  const { enabled = true } = await chrome.storage.local.get("enabled");
  await chrome.action.setBadgeText({ text: enabled ? "" : "off" });
}

chrome.commands.onCommand.addListener(async (cmd) => {
  if (cmd !== "toggle-skin") return;
  const { enabled = true } = await chrome.storage.local.get("enabled");
  await chrome.storage.local.set({ enabled: !enabled });
});
chrome.storage.onChanged.addListener((changes) => {
  if ("enabled" in changes) badge();
});
chrome.runtime.onInstalled.addListener(badge);
chrome.runtime.onStartup.addListener(badge);
