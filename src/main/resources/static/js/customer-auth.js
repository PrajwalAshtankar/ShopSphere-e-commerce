
document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    // Customer login
    if (loginForm) {
        loginForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const button = document.getElementById("loginButton");
            const message = document.getElementById("loginMessage");

            button.disabled = true;
            button.textContent = "Logging in...";

            try {
                const response = await fetch("/api/auth/login", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: document.getElementById("email").value,
                        password: document.getElementById("password").value
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Invalid email or password");
                }

                // Store JWT for subsequent API requests
                localStorage.setItem("jwtToken", data.token);

                message.className = "alert alert-success";
                message.textContent = "Login successful!";

				const userResponse = await fetch("/api/auth/me", {
				    headers: {
				        "Authorization": `Bearer ${data.token}`
				    }
				});

				if (!userResponse.ok) {
				    throw new Error("Could not retrieve account details");
				}

				const user = await userResponse.json();

				const isAdmin = user.authorities.some(
				    authority => authority.authority === "ROLE_ADMIN"
				);

				setTimeout(() => {
				    window.location.href = isAdmin
				        ? "/admin/dashboard"
				        : "/";
				}, 700);

            } catch (error) {
                message.className = "alert alert-danger";
                message.textContent = error.message;
            } finally {
                button.disabled = false;
                button.textContent = "Login";
            }
        });
    }

    // Customer registration
    if (registerForm) {
        registerForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const button = document.getElementById("registerButton");
            const message = document.getElementById("registerMessage");

            button.disabled = true;
            button.textContent = "Creating account...";

            try {
                const response = await fetch("/api/auth/register", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        fullName: document.getElementById("fullName").value,
                        email: document.getElementById("registerEmail").value,
                        password: document.getElementById("registerPassword").value
                    })
                });

                const data = await response.json().catch(() => null);

                if (!response.ok) {
                    throw new Error(
                        data?.message || "Registration failed"
                    );
                }

                message.className = "alert alert-success";
                message.textContent =
                    "Registration successful! Please login.";

                registerForm.reset();

                setTimeout(() => {
                    window.location.href = "/login";
                }, 1200);

            } catch (error) {
                message.className = "alert alert-danger";
                message.textContent = error.message;
            } finally {
                button.disabled = false;
                button.textContent = "Create Account";
            }
        });
    }
});
