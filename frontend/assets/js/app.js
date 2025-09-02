// Global application configuration and utilities
const App = {
  // Configuration
  config: {
    baseUrl: "/Sherbime/backend/public",
    endpoints: {
      login: "/api/login",
      register: "/api/register",
      logout: "/api/logout",
      services: "/api/services",
      myServices: "/api/services/mine",
      categories: "/api/categories",
      csrf: "/api/csrf-token",
    },
  },

  // Current user state
  user: null,
  csrfToken: null,

  // Initialize the application
  init() {
    this.checkAuth();
    this.initNavigation();
    this.initFlashMessages();
    this.getCsrfToken();
  },

  // Check if user is authenticated
  checkAuth() {
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        this.user = JSON.parse(userData);
      } catch {
        localStorage.removeItem("user");
      }
    }
    this.updateNavigation();
  },

  // Get CSRF token
  async getCsrfToken() {
    try {
      const r = await fetch(this.config.baseUrl + this.config.endpoints.csrf, {
        credentials: "include",
      });
      if (r.ok) {
        const d = await r.json();
        // accept several key names to be safe
        this.csrfToken = d.token || d.csrf || d.csrf_token || null;
      }
    } catch (e) {
      console.error("Failed to get CSRF:", e);
    }
  },

  // Initialize navigation
  initNavigation() {
    this.updateNavigation();

    // Mobile menu toggle
    const navToggle = document.getElementById("nav-toggle");
    const navMenu = document.getElementById("nav-menu");
    if (navToggle && navMenu) {
      navToggle.addEventListener("click", () => {
        navMenu.classList.toggle("active");
      });
    }
  },

  // Update navigation based on auth state
  updateNavigation() {
    const navAuth = document.getElementById("nav-auth");
    if (!navAuth) return;

    if (this.user) {
      navAuth.innerHTML = `
        <a href="my-services.html" class="nav-link">Të miat</a>
        <a href="create-service.html" class="nav-link">Shto shërbim</a>
        <span class="nav-user">Përshëndetje, ${this.escapeHtml(
          this.user.name
        )}</span>
        <button id="logout-btn" class="btn btn-outline">Dil</button>
      `;
      const logoutBtn = document.getElementById("logout-btn");
      if (logoutBtn)
        logoutBtn.addEventListener("click", this.logout.bind(this));
    } else {
      navAuth.innerHTML = `
        <a href="login.html" class="nav-link">Hyr</a>
        <a href="register.html" class="nav-link">Regjistrohu</a>
      `;
    }
  },

  // Initialize flash messages
  initFlashMessages() {
    const urlParams = new URLSearchParams(window.location.search);
    const success = urlParams.get("success");
    const error = urlParams.get("error");

    if (success) {
      this.showFlash(success, "success");
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    if (error) {
      this.showFlash(error, "error");
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  },

  // Show flash message
  showFlash(message, type = "success") {
    const flashContainer = document.getElementById("flash-messages");
    if (!flashContainer) return;

    const flashElement = document.createElement("div");
    flashElement.className = `flash-message flash-${type}`;
    flashElement.textContent = message;
    flashContainer.appendChild(flashElement);

    setTimeout(() => flashElement.remove(), 5000);
    flashElement.addEventListener("click", () => flashElement.remove());
  },

  // Make authenticated API request
  async apiRequest(url, options = {}) {
    const isFormData = options.body instanceof FormData;
    const defaultOptions = {
      credentials: "include",
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
      },
    };

    // Add CSRF token to POST-like requests
    const method = (options.method || "GET").toUpperCase();
    if (
      (method === "POST" ||
        method === "PUT" ||
        method === "PATCH" ||
        method === "DELETE") &&
      this.csrfToken
    ) {
      if (isFormData) {
        options.body.append("csrf", this.csrfToken);
      } else {
        const bodyObj = JSON.parse(options.body || "{}");
        bodyObj.csrf = this.csrfToken;
        options.body = JSON.stringify(bodyObj);
      }
    }

    const response = await fetch(`${this.config.baseUrl}${url}`, {
      ...defaultOptions,
      ...options,
      headers: { ...defaultOptions.headers, ...(options.headers || {}) },
    });

    if (response.status === 401) {
      this.logout();
      window.location.href = "login.html";
      return null;
    }
    return response;
  },

  // Login user (use API endpoint)
  async login(credentials) {
    try {
      const response = await this.apiRequest(this.config.endpoints.login, {
        method: "POST",
        body: JSON.stringify(credentials),
      });
      if (response && response.ok) {
        const data = await response.json();
        if (data.success) {
          this.user = data.user;
          localStorage.setItem("user", JSON.stringify(data.user));
          this.updateNavigation();
          return { success: true };
        }
        return {
          success: false,
          errors: data.errors || { general: "Login failed" },
        };
      }
      return { success: false, errors: { general: "Network error" } };
    } catch (error) {
      console.error("Login error:", error);
      return { success: false, errors: { general: "An error occurred" } };
    }
  },

  // Register user (use API endpoint)
  async register(userData) {
    try {
      const response = await this.apiRequest(this.config.endpoints.register, {
        method: "POST",
        body: JSON.stringify(userData),
      });
      if (response && response.ok) {
        const data = await response.json();
        if (data.success) {
          this.user = data.user;
          localStorage.setItem("user", JSON.stringify(data.user));
          this.updateNavigation();
          return { success: true };
        }
        return {
          success: false,
          errors: data.errors || { general: "Registration failed" },
        };
      }
      return { success: false, errors: { general: "Network error" } };
    } catch (error) {
      console.error("Registration error:", error);
      return { success: false, errors: { general: "An error occurred" } };
    }
  },

  // Logout user (use API endpoint)
  async logout() {
    try {
      await this.apiRequest(this.config.endpoints.logout, { method: "POST" });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      this.user = null;
      localStorage.removeItem("user");
      this.updateNavigation();
      // go back to your frontend, not server root
      window.location.href = "login.html";
    }
  },

  // Utility functions
  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text ?? "";
    return div.innerHTML;
  },

  formatPrice(min, max) {
    if (min && max) return `€${min} - €${max}`;
    if (min) return `Nga €${min}`;
    if (max) return `Deri €${max}`;
    return "Çmimi i negociueshëm";
  },

  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString("sq-AL");
  },

  // Form validation helpers
  validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  },
  validateRequired(value) {
    return (
      value !== null && value !== undefined && String(value).trim().length > 0
    );
  },
  validateMinLength(value, minLength) {
    return value && value.length >= minLength;
  },

  // Show form errors
  showFormErrors(errors) {
    document.querySelectorAll(".error-message").forEach((el) => {
      el.classList.remove("show");
      el.textContent = "";
    });
    Object.keys(errors).forEach((field) => {
      const errorElement = document.getElementById(`${field}-error`);
      if (errorElement) {
        errorElement.textContent = errors[field];
        errorElement.classList.add("show");
      }
    });
  },

  // Clear form errors
  clearFormErrors() {
    document.querySelectorAll(".error-message").forEach((el) => {
      el.classList.remove("show");
      el.textContent = "";
    });
  },
};

// Initialize app when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  App.init();
});

// Export for use in other files
window.App = App;
