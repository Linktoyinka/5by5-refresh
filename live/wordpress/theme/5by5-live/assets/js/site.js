// 5by5 Live: navigation (mobile panel + services disclosure). No dependencies.
(() => {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const toggle = header.querySelector(".nav-toggle");
  const subItem = header.querySelector(".has-sub");
  const subBtn = subItem && subItem.querySelector(".sub-toggle");
  const desktop = window.matchMedia("(min-width: 62em)");

  const setNav = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".nav-toggle-label").textContent = open ? "Close" : "Menu";
    document.body.classList.toggle("nav-open", open);
  };
  const setSub = (open) => {
    if (!subBtn) return;
    subBtn.setAttribute("aria-expanded", String(open));
    subItem.classList.toggle("is-open", open);
  };

  // Mobile: open the services list together with the panel so it reads as a full menu.
  // (Done on demand, not at load, to avoid a full style recalculation during page load.)
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    if (open && !desktop.matches) setSub(true);
    setNav(open);
  });
  subBtn && subBtn.addEventListener("click", () => setSub(subBtn.getAttribute("aria-expanded") !== "true"));

  desktop.addEventListener("change", () => {
    setNav(false);
    setSub(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (desktop.matches && subBtn && subBtn.getAttribute("aria-expanded") === "true") {
      setSub(false);
      subBtn.focus();
    } else if (toggle.getAttribute("aria-expanded") === "true") {
      setNav(false);
      toggle.focus();
    }
  });

  // Desktop: close the dropdown when focus or a click leaves it.
  document.addEventListener("click", (e) => {
    if (desktop.matches && subItem && !subItem.contains(e.target)) setSub(false);
  });
  subItem && subItem.addEventListener("focusout", (e) => {
    // relatedTarget is null when the window itself loses focus; keep the menu open then.
    if (desktop.matches && e.relatedTarget && !subItem.contains(e.relatedTarget)) setSub(false);
  });
})();
