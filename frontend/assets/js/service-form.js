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
  let submitting = false;

  document.addEventListener("DOMContentLoaded", async () => {
    // Require auth
    if (!App.user) {
      window.location.href = "login.html";
      return;
    }

    initializeForm();

    // Ensure CSRF token ready
    await App.getCsrfToken();

    // Load categories first so dropdown is ready
    await loadCategories();

    // Editing mode?
    const urlParams = new URLSearchParams(window.location.search);
    serviceId = urlParams.get("id");
    if (serviceId) {
      isEditing = true;
      updateFormForEdit();
      await loadServiceForEdit(serviceId);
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

    const selectedId = categorySelect.value; // preserve pre-set selection
    categorySelect.innerHTML = '<option value="">Zgjidh kategorinë</option>';

    categories.forEach((category) => {
      const option = document.createElement("option");
      option.value = String(category.id);
      option.textContent = category.name;
      categorySelect.appendChild(option);
    });

    if (selectedId) categorySelect.value = String(selectedId);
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
        input.value =
          field === "category_id"
            ? String(service[field])
            : String(service[field]);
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
      if (submitting) return;
      submitting = true;

      const formData = new FormData(form);
      const serviceData = {
        title: String(formData.get("title") || "").trim(),
        category_id: Number(formData.get("category_id") || 0),
        description: String(formData.get("description") || "").trim(),
        city: String(formData.get("city") || "").trim(),
        price_min:
          formData.get("price_min") === ""
            ? null
            : Number(formData.get("price_min")),
        price_max:
          formData.get("price_max") === ""
            ? null
            : Number(formData.get("price_max")),
      };

      const errors = validateServiceData(serviceData);
      if (Object.keys(errors).length > 0) {
        App.showFormErrors(errors);
        submitting = false;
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
        submitting = false;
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
    } else if (data.title.length > 200) {
      errors.title = "Titulli nuk mund të kalojë 200 karaktere";
    }

    if (!data.category_id || Number.isNaN(data.category_id)) {
      errors.category_id = "Kategoria është e detyrueshme";
    }

    if (!App.validateRequired(data.description)) {
      errors.description = "Përshkrimi është i detyrueshëm";
    } else if (data.description.length < 20) {
      errors.description = "Përshkrimi duhet të ketë të paktën 20 karaktere";
    }

    if (!App.validateRequired(data.city)) {
      errors.city = "Qyteti është i detyrueshëm";
    } else if (data.city.length > 100) {
      errors.city = "Qyteti nuk mund të kalojë 100 karaktere";
    }

    const priceMin = data.price_min;
    const priceMax = data.price_max;

    if (priceMin !== null && (Number.isNaN(priceMin) || priceMin < 0)) {
      errors.price_min = "Çmimi minimal duhet të jetë numër ≥ 0";
    }
    if (priceMax !== null && (Number.isNaN(priceMax) || priceMax < 0)) {
      errors.price_max = "Çmimi maksimal duhet të jetë numër ≥ 0";
    }
    if (priceMin !== null && priceMax !== null && priceMin > priceMax) {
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
