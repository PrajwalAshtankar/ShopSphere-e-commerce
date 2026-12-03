
document.addEventListener("DOMContentLoaded", async () => {

    const token = localStorage.getItem("jwtToken");

    const authLinks = document.getElementById("authLinks");

    if (!authLinks) return;

    // Visitor is not logged in
    if (!token) {
        showGuestLinks(authLinks);
        return;
    }

    try {
        const response = await fetch("/api/auth/me", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Session expired");
        }

        const user = await response.json();

        const isAdmin = user.authorities.some(
            authority => authority.authority === "ROLE_ADMIN"
        );

        showLoggedInLinks(authLinks, isAdmin);

    } catch (error) {
        localStorage.removeItem("jwtToken");
        showGuestLinks(authLinks);
    }
});

function showGuestLinks(container) {

    container.innerHTML = `
        <a href="/login" class="btn btn-outline-light me-2">
            Login
        </a>
        <a href="/register" class="btn btn-primary">
            Register
        </a>
    `;
}

function showLoggedInLinks(container, isAdmin) {
    if (isAdmin) {
        container.innerHTML = `
            <a href="/admin/dashboard"
               class="btn btn-outline-light btn-sm">
                Admin Dashboard
            </a>

            <button onclick="logout()"
                    class="btn btn-outline-warning btn-sm">
                Logout
            </button>
        `;
    } else {
        container.innerHTML = `
            <a href="/profile"
               class="btn btn-outline-light btn-sm">
                My Account
            </a>

            <button onclick="logout()"
                    class="btn btn-outline-warning btn-sm">
                Logout
            </button>
        `;
    }
}

function logout() {

    localStorage.removeItem("jwtToken");

    window.location.href = "/";
}
