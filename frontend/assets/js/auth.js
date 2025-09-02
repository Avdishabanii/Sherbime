// Authentication handling
document.addEventListener("DOMContentLoaded", () => {
  // Ensure App is defined
  if (typeof App === "undefined") {
    console.error(
      "App is not defined. Please ensure the App object is properly imported or declared."
    );
    return;
  }

  // Redirect if already logged in
  if (App.user) {
    window.location.href = "services.html";
    return;
  }

  // Login form handler
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const formData = new FormData(loginForm);
      const credentials = {
        email: formData.get("email"),
        password: formData.get("password"),
      };

      // Client-side validation
      const errors = {};

      if (!App.validateRequired(credentials.email)) {
        errors.email = "Email është i detyrueshëm";
      } else if (!App.validateEmail(credentials.email)) {
        errors.email = "Email nuk është valid";
      }

      if (!App.validateRequired(credentials.password)) {
        errors.password = "Fjalëkalimi është i detyrueshëm";
      }

      if (Object.keys(errors).length > 0) {
        App.showFormErrors(errors);
        return;
      }

      App.clearFormErrors();

      // Show loading state
      const submitBtn = loginForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = "Duke u kyçur...";
      submitBtn.disabled = true;

      try {
        await App.getCsrfToken();
        const result = await App.login(credentials);

        if (result.success) {
          App.showFlash("U kyçët me sukses!", "success");
          setTimeout(() => {
            window.location.href = "services.html";
          }, 1000);
        } else {
          App.showFormErrors(result.errors);
        }
      } catch (error) {
        App.showFlash("Ndodhi një gabim. Provo përsëri.", "error");
      } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }
    });
  }

  // Register form handler
  const registerForm = document.getElementById("register-form");
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const formData = new FormData(registerForm);
      const userData = {
        name: formData.get("name"),
        email: formData.get("email"),
        password: formData.get("password"),
      };

      // Client-side validation
      const errors = {};

      if (!App.validateRequired(userData.name)) {
        errors.name = "Emri është i detyrueshëm";
      } else if (userData.name.length < 2) {
        errors.name = "Emri duhet të ketë të paktën 2 karaktere";
      }

      if (!App.validateRequired(userData.email)) {
        errors.email = "Email është i detyrueshëm";
      } else if (!App.validateEmail(userData.email)) {
        errors.email = "Email nuk është valid";
      }

      if (!App.validateRequired(userData.password)) {
        errors.password = "Fjalëkalimi është i detyrueshëm";
      } else if (!App.validateMinLength(userData.password, 8)) {
        errors.password = "Fjalëkalimi duhet të ketë të paktën 8 karaktere";
      }

      if (Object.keys(errors).length > 0) {
        App.showFormErrors(errors);
        return;
      }

      App.clearFormErrors();

      // Show loading state
      const submitBtn = registerForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = "Duke u regjistruar...";
      submitBtn.disabled = true;

      try {
        await App.getCsrfToken();
        const result = await App.register(userData);

        if (result.success) {
          App.showFlash("U regjistruat me sukses!", "success");
          setTimeout(() => {
            window.location.href = "services.html";
          }, 1000);
        } else {
          if (result.errors) {
            App.showFormErrors(result.errors);
            if (result.errors.email) {
              App.showFlash(result.errors.email, "error");
            }
          } else if (result.error) {
            App.showFlash(result.error, "error");
          } else {
            App.showFlash("Ndodhi një gabim. Provo përsëri.", "error");
          }
        }
      } catch (error) {
        App.showFlash("Ndodhi një gabim. Provo përsëri.", "error");
      } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }
    });
  }
});
