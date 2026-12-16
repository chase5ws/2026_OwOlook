(() => {
  const ROOT = document.documentElement;
  try {
    if (localStorage.getItem("ols-on") === "0") return;
    const k = localStorage.getItem("ols-k");
    if (k) ROOT.style.setProperty("--ols-k", k);
  } catch {}
  ROOT.classList.add("ols-on", "ols-frame");
})();
