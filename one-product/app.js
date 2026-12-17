(() => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  if (toggle && header) {
    toggle.addEventListener("click", () => {
      const open = header.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
      toggle.textContent = open ? "×" : "☰";
    });
    header.querySelectorAll("nav a").forEach(link => link.addEventListener("click", () => {
      header.classList.remove("menu-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "☰";
    }));
  }
  document.querySelectorAll(".faq details").forEach(item => {
    item.addEventListener("toggle", () => {
      if (item.open) document.querySelectorAll(".faq details").forEach(other => {
        if (other !== item) other.open = false;
      });
    });
  });
})();