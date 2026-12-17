(() => {
  "use strict";
  const state = { items: [], category: "all", query: "", sort: "featured" };
  const grid = document.getElementById("catalog-grid");
  const count = document.getElementById("result-count");
  const search = document.getElementById("search-input");
  const filters = document.getElementById("category-filters");
  const sort = document.getElementById("sort-select");
  const empty = document.getElementById("empty-state");

  const normalize = value => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const safeText = value => String(value ?? "");
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  function renderFilters(categories) {
    filters.replaceChildren();
    const all = [{ id: "all", name: "Todas" }, ...categories];
    all.forEach(category => {
      const button = make("button", "filter-chip" + (state.category === category.id ? " active" : ""), category.name);
      button.type = "button";
      button.dataset.category = category.id;
      button.setAttribute("aria-pressed", String(state.category === category.id));
      button.addEventListener("click", () => {
        state.category = category.id;
        renderFilters(categories);
        render();
      });
      filters.append(button);
    });
  }

  function card(item) {
    const article = make("article", "tool-card");
    const top = make("div", "card-top");
    const icon = make("span", "tool-icon", safeText(item.symbol || item.name.slice(0, 2)).slice(0, 3));
    icon.setAttribute("aria-hidden", "true");
    top.append(icon, make("span", "tool-category", safeText(item.category)));
    const title = make("h3", "", safeText(item.name));
    const description = make("p", "", safeText(item.description));
    const bottom = make("div", "card-bottom");
    bottom.append(make("span", "pricing", safeText(item.pricing_label || "Consulte o site oficial")));
    const link = make("a", "tool-link", "Site oficial ↗");
    link.href = item.official_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", "Abrir site oficial de " + item.name + " em nova aba");
    bottom.append(link);
    article.append(top, title, description, bottom);
    return article;
  }

  function render() {
    const q = normalize(state.query);
    let items = state.items.filter(item => {
      const matchesCategory = state.category === "all" || item.category_id === state.category;
      const searchable = normalize([item.name, item.description, item.category, ...(item.tags || [])].join(" "));
      return matchesCategory && (!q || searchable.includes(q));
    });
    if (state.sort === "az") items.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    if (state.sort === "za") items.sort((a, b) => b.name.localeCompare(a.name, "pt-BR"));
    grid.replaceChildren();
    items.forEach(item => grid.append(card(item)));
    count.textContent = String(items.length).padStart(2, "0");
    empty.hidden = items.length > 0;
    grid.hidden = items.length === 0;
  }

  async function init() {
    document.getElementById("year").textContent = new Date().getFullYear();
    try {
      const [catalogResponse, categoriesResponse] = await Promise.all([
        fetch("data/catalog.json", { cache: "no-cache" }),
        fetch("data/categories.json", { cache: "no-cache" })
      ]);
      if (!catalogResponse.ok || !categoriesResponse.ok) throw new Error("Não foi possível carregar os dados do catálogo.");
      const catalog = await catalogResponse.json();
      const categories = await categoriesResponse.json();
      if (!Array.isArray(catalog.items) || !Array.isArray(categories)) throw new Error("Formato de catálogo inválido.");
      state.items = catalog.items;
      renderFilters(categories);
      render();
    } catch (error) {
      grid.replaceChildren(make("div", "loading-state", "O catálogo não pôde ser carregado. Atualize a página mais tarde."));
      count.textContent = "—";
      console.error("Sinth Tag:", error);
    }
  }

  search.addEventListener("input", event => { state.query = event.target.value; render(); });
  sort.addEventListener("change", event => { state.sort = event.target.value; render(); });
  document.getElementById("clear-filters").addEventListener("click", () => {
    state.category = "all"; state.query = ""; state.sort = "featured";
    search.value = ""; sort.value = "featured";
    fetch("data/categories.json").then(r => r.json()).then(renderFilters);
    render();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
      event.preventDefault(); search.focus();
    }
  });
  init();
})();