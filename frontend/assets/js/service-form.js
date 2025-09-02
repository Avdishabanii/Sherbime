// Service creation and editing functionality
(() => {
  const App = window.App;
  if (!App) {
    console.error(
      "App not loaded. Include assets/js/app.js BEFORE service-form.js"
    );
    return;
  }

  let categories = [];
  let isEditing = false;
  let serviceId = null;

  document.addEventListener("DOMContentLoaded", () => {
    // Require auth
    if (!App.user) {
      window.location.href = "login.html";
      return;
    }

    loadCategories();
    initializeForm();

    // Editing mode?
    const urlParams = new URLSearchParams(window.location.search);
    serviceId = urlParams.get("id");
    if (serviceId) {
      isEditing = true;
      loadServiceForEdit(serviceId);
      updateFormForEdit();
    }
  });

  // Load categories for dropdown
  async function loadCategories() {
    try {
      const response = await App.apiRequest(App.config.endpoints.categories);
      if (response && response.ok) {
        const data = await response.json();
        categories = data.categories || [];
        populateCategoryDropdown();
      }
    } catch (error) {
      console.error("Failed to load categories:", error);
      App.showFlash("Gabim në ngarkimin e kategorive", "error");
    }
  }

  function populateCategoryDropdown() {
    const categorySelect = document.getElementById("category_id");
    if (!categorySelect) return;

    categorySelect.innerHTML = '<option value="">Zgjidh kategorinë</option>';
    categories.forEach((category) => {
      const option = document.createElement("option");
      option.value = category.id;
      option.textContent = category.name;
      categorySelect.appendChild(option);
    });
  }

  // Load service data for editing
  async function loadServiceForEdit(id) {
    try {
      const response = await App.apiRequest(
        `${App.config.endpoints.services}/${id}`
      );
      if (response && response.ok) {
        const data = await response.json();
        if (data.service) {
          populateForm(data.service);
        } else {
          App.showFlash("Shërbimi nuk u gjet", "error");
          window.location.href = "my-services.html";
        }
      } else {
        throw new Error("Failed to load service");
      }
    } catch (error) {
      console.error("Failed to load service:", error);
      App.showFlash("Gabim në ngarkimin e shërbimit", "error");
      window.location.href = "my-services.html";
    }
  }

  function populateForm(service) {
    const form = document.getElementById("create-service-form");
    if (!form) return;

    const fields = [
      "title",
      "category_id",
      "description",
      "city",
      "price_min",
      "price_max",
    ];
    fields.forEach((field) => {
      const input = form.querySelector(`[name="${field}"]`);
      if (input && service[field] !== undefined && service[field] !== null) {
        input.value = service[field];
      }
    });
  }

  function updateFormForEdit() {
    const formHeader = document.querySelector(".form-header h1");
    const submitBtn = document.querySelector('button[type="submit"]');
    if (formHeader) formHeader.textContent = "Ndrysho Shërbimin";
    if (submitBtn) submitBtn.textContent = "Ruaj Ndryshimet";
  }

  function initializeForm() {
    const form = document.getElementById("create-service-form");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const formData = new FormData(form);
      const serviceData = {
        title: formData.get("title"),
        category_id: formData.get("category_id"),
        description: formData.get("description"),
        city: formData.get("city"),
        price_min: formData.get("price_min"),
        price_max: formData.get("price_max"),
      };

      const errors = validateServiceData(serviceData);
      if (Object.keys(errors).length > 0) {
        App.showFormErrors(errors);
        return;
      }
      App.clearFormErrors();

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = isEditing
        ? "Duke ruajtur..."
        : "Duke publikuar...";
      submitBtn.disabled = true;

      try {
        const result = isEditing
          ? await updateService(serviceId, serviceData)
          : await createService(serviceData);

        if (result.success) {
          App.showFlash(
            isEditing
              ? "Shërbimi u ndryshua me sukses!"
              : "Shërbimi u publikua me sukses!",
            "success"
          );
          setTimeout(() => (window.location.href = "my-services.html"), 1000);
        } else {
          App.showFormErrors(result.errors);
        }
      } catch (err) {
        console.error("Create/update service error:", err);
        App.showFlash("Ndodhi një gabim. Provo përsëri.", "error");
      } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }
    });

    const priceMin = document.getElementById("price_min");
    const priceMax = document.getElementById("price_max");
    if (priceMin && priceMax) {
      priceMin.addEventListener("input", validatePriceRange);
      priceMax.addEventListener("input", validatePriceRange);
    }
  }

  function validateServiceData(data) {
    const errors = {};
    if (!App.validateRequired(data.title)) {
      errors.title = "Titulli është i detyrueshëm";
    } else if (data.title.length < 5) {
      errors.title = "Titulli duhet të ketë të paktën 5 karaktere";
    }
    if (!App.validateRequired(data.category_id))
      errors.category_id = "Kategoria është e detyrueshme";
    if (!App.validateRequired(data.description)) {
      errors.description = "Përshkrimi është i detyrueshëm";
    } else if (data.description.length < 20) {
      errors.description = "Përshkrimi duhet të ketë të paktën 20 karaktere";
    }
    if (!App.validateRequired(data.city))
      errors.city = "Qyteti është i detyrueshëm";

    const priceMin = Number.parseFloat(data.price_min);
    const priceMax = Number.parseFloat(data.price_max);
    if (data.price_min && isNaN(priceMin))
      errors.price_min = "Çmimi minimal duhet të jetë numër";
    else if (priceMin < 0)
      errors.price_min = "Çmimi minimal nuk mund të jetë negativ";

    if (data.price_max && isNaN(priceMax))
      errors.price_max = "Çmimi maksimal duhet të jetë numër";
    else if (priceMax < 0)
      errors.price_max = "Çmimi maksimal nuk mund të jetë negativ";

    if (!isNaN(priceMin) && !isNaN(priceMax) && priceMin > priceMax) {
      errors.price_max = "Çmimi maksimal duhet të jetë më i madh se minimali";
    }
    return errors;
  }

  function validatePriceRange() {
    const priceMin = document.getElementById("price_min");
    const priceMax = document.getElementById("price_max");
    const priceMaxError = document.getElementById("price_max-error");
    if (!priceMin || !priceMax || !priceMaxError) return;

    const min = Number.parseFloat(priceMin.value);
    const max = Number.parseFloat(priceMax.value);
    if (!isNaN(min) && !isNaN(max) && min > max) {
      priceMaxError.textContent =
        "Çmimi maksimal duhet të jetë më i madh se minimali";
      priceMaxError.classList.add("show");
    } else {
      priceMaxError.classList.remove("show");
    }
  }

  async function createService(serviceData) {
    try {
      const response = await App.apiRequest(App.config.endpoints.services, {
        method: "POST",
        body: JSON.stringify(serviceData),
      });
      if (response && response.ok) {
        const data = await response.json();
        return { success: data.success !== false, errors: data.errors || {} };
      }
      return { success: false, errors: { general: "Network error" } };
    } catch (err) {
      console.error("Create service error:", err);
      return { success: false, errors: { general: "An error occurred" } };
    }
  }

  async function updateService(id, serviceData) {
    try {
      const response = await App.apiRequest(
        `${App.config.endpoints.services}/${id}/update`,
        {
          method: "POST",
          body: JSON.stringify(serviceData),
        }
      );
      if (response && response.ok) {
        const data = await response.json();
        return { success: data.success !== false, errors: data.errors || {} };
      }
      return { success: false, errors: { general: "Network error" } };
    } catch (err) {
      console.error("Update service error:", err);
      return { success: false, errors: { general: "An error occurred" } };
    }
  }
})();
