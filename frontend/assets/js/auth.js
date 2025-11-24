import { URL_LOCAL } from "./config.js";

function handleResponse(res, errorEl) {
  return res.json().then((result) => {
    if (!res.ok) {
      if (errorEl) errorEl.textContent = result.message || "Error";
      throw new Error(result.message || "Error");
    }
    return result;
  });
}

const loginForm = document.getElementById("loginForm");
if (loginForm) {
  const loginError = document.getElementById("loginError");
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.textContent = "";

    const formData = new FormData(loginForm);
    const data = {
      email: formData.get("email"),
      password: formData.get("password"),
    };

    try {
      const res = await fetch(`${URL_LOCAL}/api/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await handleResponse(res, loginError);

      // Lưu token và user info
      localStorage.setItem("token", result.token);
      localStorage.setItem("userId", result.user.id);
      localStorage.setItem("userRole", result.user.role);
      localStorage.setItem("displayName", result.user.displayName);

      window.location.href = "/pages/dashboard.html";
    } catch (err) {
      console.error(err);
    }
  });
}

const registerForm = document.getElementById("registerForm");
if (registerForm) {
  const registerError = document.getElementById("registerError");
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    registerError.textContent = "";

    const formData = new FormData(registerForm);
    const displayName = formData.get("displayName");
    const email = formData.get("email");
    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");

    if (password !== confirmPassword) {
      registerError.textContent = "Passwords do not match";
      return;
    }

    const data = { displayName, email, password };

    try {
      const res = await fetch(`${URL_LOCAL}/api/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await handleResponse(res, registerError);

      // Nếu backend trả token, lưu luôn (auto login)
      if (result.token) {
        localStorage.setItem("token", result.token);
        localStorage.setItem("userId", result.user.id);
        localStorage.setItem("userRole", result.user.role);
        localStorage.setItem("displayName", result.user.displayName);
        window.location.href = "/pages/dashboard.html";
      } else {
        alert("Registration successful! Please login.");
        window.location.href = "/index.html";
      }
    } catch (err) {
      console.error(err);
    }
  });
}
