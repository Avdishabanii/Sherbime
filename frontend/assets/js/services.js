// Services listing + filters
(() => {
  const App = window.App;
  if (!App) {
    console.error(
      "App not loaded. Include assets/js/app.js BEFORE services.js"
    );
    return;
  }

  let currentFilters = {
    query: "",
    category_id: "",
    city: "",
    price_min: "",
    price_max: "",
  };

  let categories = [];

  document.addEventListener("DOMContentLoaded", () => {
    loadCategories();
    loadServices();
    initializeFilters();
  });

  // Load categories for filter dropdown
  async function loadCategories() {
    try {
      const response = await App.apiRequest(App.config.endpoints.categories);
      if (response && response.ok) {
        const data = await response.json();
        categories = data.categories || [];
        populateCategoryFilter();
      }
    } catch (error) {
      console.error("Failed to load categories:", error);
      App.showFlash?.("Gabim në ngarkimin e kategorive", "error");
    }
  }

  // Populate category filter dropdown
  function populateCategoryFilter() {
    const categoryFilter = document.getElementById("category-filter");
    if (!categoryFilter) return;

    categoryFilter.innerHTML = '<option value="">Të gjitha kategoritë</option>';
    categories.forEach((category) => {
      const option = document.createElement("option");
      option.value = category.id;
      option.textContent = category.name;
      categoryFilter.appendChild(option);
    });
  }

  // Load services with current filters
  async function loadServices() {
    const servicesGrid = document.getElementById("services-grid");
    const loading = document.getElementById("loading");
    const noResults = document.getElementById("no-results");
    if (!servicesGrid) return;

    if (loading) loading.style.display = "block";
    servicesGrid.style.display = "none";
    if (noResults) noResults.style.display = "none";

    try {
      const params = new URLSearchParams();
      Object.keys(currentFilters).forEach((key) => {
        const val = currentFilters[key];
        if (val !== undefined && val !== null && String(val).trim() !== "") {
          params.append(key, val);
        }
      });

      const url = `${App.config.endpoints.services}?${params.toString()}`;
      const response = await App.apiRequest(url);

      if (response && response.ok) {
        const data = await response.json();
        displayServices(data.services || []);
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

  // Display services in grid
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
        const cat = service.category_name || service.category || "Kategori";
        const desc = service.description || "";
        const provider = service.user_name || "Përdorues";
        return `
        <div class="service-card">
          <h3>${App.escapeHtml(service.title)}</h3>
          <div class="service-meta">
            <span class="service-category">${App.escapeHtml(cat)}</span>
            <span class="service-location">📍 ${App.escapeHtml(
              service.city || ""
            )}</span>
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

  // Initialize filter event listeners
  function initializeFilters() {
    const searchBtn = document.getElementById("search-btn");
    const filterBtn = document.getElementById("filter-btn");
    const clearFiltersBtn = document.getElementById("clear-filters");
    const searchQuery = document.getElementById("search-query");

    if (searchBtn) searchBtn.addEventListener("click", performSearch);
    if (searchQuery) {
      searchQuery.addEventListener("keypress", (e) => {
        if (e.key === "Enter") performSearch();
      });
    }
    if (filterBtn) filterBtn.addEventListener("click", applyFilters);
    if (clearFiltersBtn)
      clearFiltersBtn.addEventListener("click", clearFilters);
  }

  // Perform search
  function performSearch() {
    const searchQuery = document.getElementById("search-query");
    if (searchQuery) {
      currentFilters.query = searchQuery.value.trim();
      loadServices();
    }
  }

  // Apply filters
  function applyFilters() {
    const categoryFilter = document.getElementById("category-filter");
    const cityFilter = document.getElementById("city-filter");
    const priceMin = document.getElementById("price-min");
    const priceMax = document.getElementById("price-max");

    currentFilters.category_id = categoryFilter ? categoryFilter.value : "";
    currentFilters.city = cityFilter ? cityFilter.value.trim() : "";
    currentFilters.price_min = priceMin ? priceMin.value : "";
    currentFilters.price_max = priceMax ? priceMax.value : "";

    loadServices();
  }

  // Clear all filters
  function clearFilters() {
    currentFilters = {
      query: "",
      category_id: "",
      city: "",
      price_min: "",
      price_max: "",
    };

    const searchQuery = document.getElementById("search-query");
    const categoryFilter = document.getElementById("category-filter");
    const cityFilter = document.getElementById("city-filter");
    const priceMin = document.getElementById("price-min");
    const priceMax = document.getElementById("price-max");

    if (searchQuery) searchQuery.value = "";
    if (categoryFilter) categoryFilter.value = "";
    if (cityFilter) cityFilter.value = "";
    if (priceMin) priceMin.value = "";
    if (priceMax) priceMax.value = "";

    loadServices();
  }
})();
