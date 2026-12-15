(() => {
  const ROOT = document.documentElement;
  try {
    if (localStorage.getItem("ols-on") === "1") {
      ROOT.classList.add("ols-on", "ols-boot");
      setTimeout(() => ROOT.classList.remove("ols-boot"), 3000);
    }
  } catch {}
})();
