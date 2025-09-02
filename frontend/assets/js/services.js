// Services listing + filters (debounced search, URL state, optional pagination)
(() => {
  const App = window.App;
  if (!App) {
    console.error(
      "App not loaded. Include assets/js/app.js BEFORE services.js"
    );
    return;
  }

  // --- State ---
  let categories = [];
  let currentFilters = {
    query: "",
    category_id: "",
    city: "",
    price_min: "",
    price_max: "",
    page: 1, // I will add pagination later
    per_page: 20, // I will add pagination later
  };

  // Read initial filters from URL (shareable state)
  const params = new URLSearchParams(window.location.search);
  currentFilters.query = params.get("query") ?? "";
  currentFilters.category_id = params.get("category_id") ?? "";
  currentFilters.city = params.get("city") ?? "";
  currentFilters.price_min = params.get("price_min") ?? "";
  currentFilters.price_max = params.get("price_max") ?? "";
  if (params.get("page"))
    currentFilters.page = Math.max(1, Number(params.get("page")) || 1);
  if (params.get("per_page"))
    currentFilters.per_page = Math.max(1, Number(params.get("per_page")) || 20);

  // --- DOM Ready ---
  document.addEventListener("DOMContentLoaded", async () => {
    bindFilterControls();
    reflectFiltersToInputs(); // set inputs from currentFilters
    await loadCategories(); // categories first (for dropdown labels)
    await loadServices(); // then the data

    // Optional: paginate controls (if you add them in HTML)
    bindPaginationControls();
  });

  // --- Helpers ---
  function debounce(fn, ms = 300) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), ms);
    };
  }

  function setURLFromFilters() {
    const p = new URLSearchParams();
    Object.entries(currentFilters).forEach(([k, v]) => {
      const s = String(v ?? "");
      if (s.trim() !== "" && !(k === "page" && Number(s) === 1)) {
        p.set(k, s);
      }
    });
    const qs = p.toString();
    const nextUrl = qs
      ? `${window.location.pathname}?${qs}`
      : window.location.pathname;
    window.history.replaceState({}, document.title, nextUrl);
  }

  function reflectFiltersToInputs() {
    const q = document.getElementById("search-query");
    const cat = document.getElementById("category-filter");
    const city = document.getElementById("city-filter");
    const pmin = document.getElementById("price-min");
    const pmax = document.getElementById("price-max");
    if (q) q.value = currentFilters.query;
    if (cat) cat.value = currentFilters.category_id;
    if (city) city.value = currentFilters.city;
    if (pmin) pmin.value = currentFilters.price_min;
    if (pmax) pmax.value = currentFilters.price_max;
  }

  function normalizeFilters() {
    // trim strings and coerce numbers if you later add server-side pagination
    currentFilters.query = String(currentFilters.query || "").trim();
    currentFilters.city = String(currentFilters.city || "").trim();
    currentFilters.category_id = String(currentFilters.category_id || "");
    currentFilters.price_min = String(currentFilters.price_min || "");
    currentFilters.price_max = String(currentFilters.price_max || "");
    currentFilters.page = Math.max(1, Number(currentFilters.page) || 1);
    currentFilters.per_page = Math.max(
      1,
      Number(currentFilters.per_page) || 20
    );
  }

  function buildQueryString() {
    const p = new URLSearchParams();
    Object.entries(currentFilters).forEach(([k, v]) => {
      const s = String(v ?? "");
      if (s.trim() !== "") p.append(k, s);
    });
    return p.toString();
  }

  function truncate(text, n = 180) {
    const t = String(text || "");
    return t.length > n ? `${t.slice(0, n)}…` : t;
  }

  // --- Categories ---
  async function loadCategories() {
    try {
      const response = await App.apiRequest(App.config.endpoints.categories);
      if (response && response.ok) {
        const data = await response.json();
        categories = data.categories || [];
        populateCategoryFilter();
      }
    } catch (err) {
      console.error("Failed to load categories:", err);
      App.showFlash?.("Gabim në ngarkimin e kategorive", "error");
    }
  }

  function populateCategoryFilter() {
    const categoryFilter = document.getElementById("category-filter");
    if (!categoryFilter) return;

    categoryFilter.innerHTML = '<option value="">Të gjitha kategoritë</option>';
    categories.forEach((category) => {
      const option = document.createElement("option");
      option.value = String(category.id);
      option.textContent = category.name;
      categoryFilter.appendChild(option);
    });

    // reflect current selection from state
    if (currentFilters.category_id) {
      categoryFilter.value = String(currentFilters.category_id);
    }
  }

  // --- Services ---
  async function loadServices() {
    const servicesGrid = document.getElementById("services-grid");
    const loading = document.getElementById("loading");
    const noResults = document.getElementById("no-results");
    if (!servicesGrid) return;

    if (loading) loading.style.display = "block";
    servicesGrid.style.display = "none";
    if (noResults) noResults.style.display = "none";

    try {
      normalizeFilters();
      setURLFromFilters(); // keep URL in sync with current filters

      const url = `${App.config.endpoints.services}?${buildQueryString()}`;
      const response = await App.apiRequest(url);

      if (response && response.ok) {
        const data = await App.parseJSON(response);
        const list = Array.isArray(data.services) ? data.services : [];
        displayServices(list);

        // If/when backend returns pagination metadata, wire here:
        // updatePaginationControls(data.page, data.total_pages);
      } else {
        throw new Error("Failed to load services");
      }
    } catch (error) {
      console.error("Failed to load services:", error);
      App.showFlash?.("Gabim në ngarkimin e shërbimeve", "error");
      displayServices([]);
    } finally {
      if (loading) loading.style.display = "none";
    }
  }

  function displayServices(services) {
    const servicesGrid = document.getElementById("services-grid");
    const noResults = document.getElementById("no-results");
    if (!servicesGrid) return;

    if (!services.length) {
      servicesGrid.style.display = "none";
      if (noResults) noResults.style.display = "block";
      return;
    }

    servicesGrid.style.display = "grid";
    if (noResults) noResults.style.display = "none";

    servicesGrid.innerHTML = services
      .map((service) => {
        const cat = service.category ?? service.category_name ?? "Kategori";
        const desc = truncate(service.description, 180);
        const provider = service.user_name ?? "Përdorues";
        const city = service.city ?? "";
        return `
          <div class="service-card">
            <h3>${App.escapeHtml(service.title)}</h3>
            <div class="service-meta">
              <span class="service-category">${App.escapeHtml(cat)}</span>
              <span class="service-location">📍 ${App.escapeHtml(city)}</span>
              <span class="service-price">${App.formatPrice(
                service.price_min,
                service.price_max
              )}</span>
            </div>
            <div class="service-description">
              ${App.escapeHtml(desc)}
            </div>
            <div class="service-footer">
              <span class="service-provider">Nga: ${App.escapeHtml(
                provider
              )}</span>
              <a href="service-detail.html?id=${
                service.id
              }" class="btn btn-primary">Shiko</a>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // --- Filters & Search ---
  function bindFilterControls() {
    const searchBtn = document.getElementById("search-btn");
    const searchQuery = document.getElementById("search-query");
    const categoryFilter = document.getElementById("category-filter");
    const cityFilter = document.getElementById("city-filter");
    const priceMin = document.getElementById("price-min");
    const priceMax = document.getElementById("price-max");
    const filterBtn = document.getElementById("filter-btn");
    const clearFiltersBtn = document.getElementById("clear-filters");

    const runSearch = debounce(() => {
      currentFilters.query = (searchQuery?.value || "").trim();
      currentFilters.page = 1; // reset page on new search
      loadServices();
    }, 350);

    if (searchBtn) searchBtn.addEventListener("click", runSearch);
    if (searchQuery) {
      searchQuery.addEventListener("input", runSearch); // debounced typing
      searchQuery.addEventListener("keypress", (e) => {
        if (e.key === "Enter") runSearch();
      });
    }

    if (filterBtn) {
      filterBtn.addEventListener("click", () => {
        currentFilters.category_id = categoryFilter ? categoryFilter.value : "";
        currentFilters.city = cityFilter ? cityFilter.value.trim() : "";
        currentFilters.price_min = priceMin ? priceMin.value : "";
        currentFilters.price_max = priceMax ? priceMax.value : "";
        currentFilters.page = 1; // reset page on filter change
        loadServices();
      });
    }

    if (clearFiltersBtn) {
      clearFiltersBtn.addEventListener("click", () => {
        currentFilters = {
          query: "",
          category_id: "",
          city: "",
          price_min: "",
          price_max: "",
          page: 1,
          per_page: 20,
        };
        if (searchQuery) searchQuery.value = "";
        if (categoryFilter) categoryFilter.value = "";
        if (cityFilter) cityFilter.value = "";
        if (priceMin) priceMin.value = "";
        if (priceMax) priceMax.value = "";
        loadServices();
      });
    }
  }

  // --- Pagination (optional – only if you add UI & backend support) ---
  function bindPaginationControls() {
    const pagination = document.getElementById("pagination");
    if (!pagination) return;

    pagination.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-page]");
      if (!btn) return;
      const next = Number(btn.getAttribute("data-page"));
      if (Number.isFinite(next) && next >= 1 && next !== currentFilters.page) {
        currentFilters.page = next;
        loadServices();
      }
    });
  }

  // If your backend returns total pages, update your pagination UI here
  function updatePaginationControls(/* page, totalPages */) {
    // Example skeleton (adjust to your actual markup)
    // const pagination = document.getElementById("pagination");
    // if (!pagination) return;
    // pagination.innerHTML = "";
    // for (let p = 1; p <= totalPages; p++) {
    //   const btn = document.createElement("button");
    //   btn.className = `page-btn ${p === page ? "active" : ""}`;
    //   btn.textContent = p;
    //   btn.setAttribute("data-page", String(p));
    //   pagination.appendChild(btn);
    // }
  }
})();
