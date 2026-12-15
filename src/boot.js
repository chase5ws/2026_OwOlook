(() => {
  const ROOT = document.documentElement;
  try {
    if (localStorage.getItem("ols-on") === "0") return;
  } catch {}
  ROOT.classList.add("ols-on", "ols-boot");
  window.__olsBootTimer = setTimeout(() => ROOT.classList.remove("ols-boot"), 10000);
})();
