// My services management functionality
(() => {
  const App = window.App;
  if (!App) {
    console.error(
      "App not loaded. Include assets/js/app.js BEFORE my-services.js"
    );
    return;
  }

  let myServices = [];
  let serviceToDelete = null;

  document.addEventListener("DOMContentLoaded", () => {
    // Require auth
    if (!App.user) {
      window.location.href = "login.html";
      return;
    }
    loadMyServices();
    initializeModal();
  });

  // Load user's services
  async function loadMyServices() {
    const loading = document.getElementById("loading");
    const noServices = document.getElementById("no-services");
    const tableContainer = document.querySelector(".table-container");

    if (loading) loading.style.display = "block";
    if (noServices) noServices.style.display = "none";
    if (tableContainer) tableContainer.style.display = "none";

    try {
      const response = await App.apiRequest(App.config.endpoints.myServices);
      if (response && response.ok) {
        const data = await response.json();
        myServices = data.services || [];
        displayMyServices();
      } else {
        throw new Error("Failed to load services");
      }
    } catch (error) {
      console.error("Failed to load my services:", error);
      App.showFlash?.("Gabim në ngarkimin e shërbimeve", "error");
      displayMyServices([]);
    } finally {
      if (loading) loading.style.display = "none";
    }
  }

  // Display services in table
  function displayMyServices() {
    const tableContainer = document.querySelector(".table-container");
    const noServices = document.getElementById("no-services");
    const tbody = document.getElementById("my-services-tbody");

    if (!tbody) return;

    if (!myServices.length) {
      if (tableContainer) tableContainer.style.display = "none";
      if (noServices) noServices.style.display = "block";
      return;
    }

    if (tableContainer) tableContainer.style.display = "block";
    if (noServices) noServices.style.display = "none";

    tbody.innerHTML = myServices
      .map((service) => {
        const desc = service.description || "";
        const category = service.category || service.category_name || "N/A";
        return `
    <tr>
      <td>
        <strong>${App.escapeHtml(service.title)}</strong>
        <div style="font-size:.875rem;color:var(--text-muted);margin-top:.25rem;">
          ${App.escapeHtml(desc.substring(0, 100))}${
          desc.length > 100 ? "..." : ""
        }
        </div>
      </td>
      <td>${App.escapeHtml(category)}</td>
      <td>${App.escapeHtml(service.city || "")}</td>
      <td>${App.formatPrice(service.price_min, service.price_max)}</td>
      <td>
        <span class="status-badge ${
          service.is_active ? "status-active" : "status-inactive"
        }">
          ${service.is_active ? "Aktiv" : "Joaktiv"}
        </span>
      </td>
      <td>
        <div class="service-actions">
          <a href="service-detail.html?id=${
            service.id
          }" class="btn btn-outline">Shiko</a>
          <a href="create-service.html?id=${
            service.id
          }" class="btn btn-primary">Ndrysho</a>
          <button class="btn btn-danger js-delete" data-id="${
            service.id
          }" data-title="${App.escapeHtml(service.title)}">
            Fshi
          </button>
        </div>
      </td>
    </tr>`;
      })
      .join("");
  }

  // Initialize delete confirmation modal
  function initializeModal() {
    const modal = document.getElementById("delete-modal");
    const confirmBtn = document.getElementById("confirm-delete");
    const cancelBtn = document.getElementById("cancel-delete");

    if (confirmBtn) {
      confirmBtn.addEventListener("click", async () => {
        if (serviceToDelete) {
          await deleteService(serviceToDelete);
          hideDeleteModal();
        }
      });
    }
    if (cancelBtn) cancelBtn.addEventListener("click", hideDeleteModal);
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) hideDeleteModal();
      });
    }

    // 🔽 Add this once to handle all delete buttons
    document.addEventListener("click", (e) => {
      const btn = e.target.closest(".js-delete");
      if (!btn) return;
      const id = Number(btn.dataset.id);
      const title = btn.dataset.title || "";
      confirmDelete(id, title);
    });
  }

  // Show delete confirmation modal
  function confirmDelete(serviceId, serviceTitle) {
    serviceToDelete = serviceId;
    const modal = document.getElementById("delete-modal");
    const modalContent = modal?.querySelector(".modal-content p");
    if (modalContent) {
      modalContent.textContent = `Je i sigurt që dëshiron të fshish shërbimin "${serviceTitle}"? Ky veprim nuk mund të zhbëhet.`;
    }
    if (modal) modal.style.display = "flex";
  }

  // Hide delete confirmation modal
  function hideDeleteModal() {
    const modal = document.getElementById("delete-modal");
    if (modal) modal.style.display = "none";
    serviceToDelete = null;
  }

  // Delete service
  async function deleteService(serviceId) {
    const confirmBtn = document.getElementById("confirm-delete");
    const originalText = confirmBtn ? confirmBtn.textContent : "";

    if (confirmBtn) {
      confirmBtn.textContent = "Duke fshirë...";
      confirmBtn.disabled = true;
    }

    try {
      const url = `${App.config.endpoints.services}/${serviceId}/delete`;
      const response = await App.apiRequest(url, { method: "POST" });

      if (response && response.ok) {
        const data = await response.json().catch(() => ({}));
        if (data.success !== false) {
          App.showFlash?.("Shërbimi u fshi me sukses!", "success");
          myServices = myServices.filter((s) => s.id != serviceId);
          displayMyServices();
        } else {
          App.showFlash?.(
            data.message || "Gabim në fshirjen e shërbimit",
            "error"
          );
        }
      } else {
        throw new Error("Failed to delete service");
      }
    } catch (error) {
      console.error("Delete service error:", error);
      App.showFlash?.("Ndodhi një gabim. Provo përsëri.", "error");
    } finally {
      if (confirmBtn) {
        confirmBtn.textContent = originalText;
        confirmBtn.disabled = false;
      }
    }
  }

  // Expose for inline onclick
  window.confirmDelete = confirmDelete;
})();
