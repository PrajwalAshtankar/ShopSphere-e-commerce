
const API_BASE_URL = "http://localhost:8080/api/cart";

const loading = document.getElementById("loading");
const emptyCart = document.getElementById("emptyCart");
const cartContent = document.getElementById("cartContent");
const cartItemsContainer = document.getElementById("cartItems");
const messageArea = document.getElementById("messageArea");

function getToken() {
    return localStorage.getItem("jwtToken");
}

function showMessage(message, type = "danger") {
    if (!messageArea) return;

    messageArea.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show">
            ${escapeHtml(message)}
            <button type="button" class="btn-close"
                    data-bs-dismiss="alert"></button>
        </div>`;
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function safeImageUrl(value) {
    try {
        const url = new URL(value, window.location.origin);

        return ["http:", "https:"].includes(url.protocol)
            ? url.href
            : "";
    } catch {
        return "";
    }
}

function formatPrice(value) {
    return Number(value || 0).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });
}

async function cartRequest(url, options = {}) {
    const token = getToken();

    if (!token) {
        window.location.href = "/login";
        throw new Error("Please login to access your cart.");
    }

    const response = await fetch(url, {
        ...options,
        headers: {
            "Authorization": `Bearer ${token}`,
            ...(options.body ? {
                "Content-Type": "application/json"
            } : {}),
            ...options.headers
        }
    });

    if (response.status === 401 || response.status === 403) {
        throw new Error(
            "Your session may have expired. Please login again."
        );
    }

    if (response.status === 204) {
        return null;
    }

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(
            error.message || `Request failed (${response.status})`
        );
    }

    return response.json();
}

async function loadCart() {
    if (!loading || !emptyCart || !cartContent || !cartItemsContainer) {
        console.error("Cart HTML elements are missing.");
        return;
    }

    loading.classList.remove("d-none");
    emptyCart.classList.add("d-none");
    cartContent.classList.add("d-none");

    if (messageArea) {
        messageArea.innerHTML = "";
    }

    try {
        const cart = await cartRequest(API_BASE_URL);
        renderCart(cart);
    } catch (error) {
        showMessage(error.message);
    } finally {
        loading.classList.add("d-none");
    }
}

function renderCart(cart) {
    if (!cart || !cart.items || cart.items.length === 0) {
        emptyCart.classList.remove("d-none");
        return;
    }

    cartContent.classList.remove("d-none");

    cartItemsContainer.innerHTML = cart.items.map(item => {
        const imageUrl = safeImageUrl(item.imageUrl);

        const image = imageUrl
            ? `<img src="${escapeHtml(imageUrl)}"
                    class="product-image"
                    alt="${escapeHtml(item.productName)}">`
            : `<div class="product-image d-flex align-items-center
                          justify-content-center text-muted">
                    No Image
               </div>`;

        return `
            <div class="d-flex flex-wrap align-items-center gap-3
                        py-3 border-bottom"
                 data-product-id="${Number(item.productId)}">

                ${image}

                <div class="flex-grow-1">
                    <h6 class="mb-1">
                        ${escapeHtml(item.productName)}
                    </h6>

                    <small class="text-muted">
                        SKU: ${escapeHtml(item.sku)}
                    </small>

                    <div class="mt-1 fw-semibold">
                        ${formatPrice(item.price)}
                    </div>
                </div>

                <div class="quantity-control">
                    <button class="btn btn-outline-secondary btn-sm"
                            data-action="decrease"
                            ${item.quantity <= 1 ? "disabled" : ""}>
                        −
                    </button>

                    <span class="fw-semibold">
                        ${Number(item.quantity)}
                    </span>

                    <button class="btn btn-outline-secondary btn-sm"
                            data-action="increase"
                            ${item.quantity >= item.availableStock
                                ? "disabled" : ""}>
                        +
                    </button>
                </div>

                <div class="text-end" style="min-width: 100px;">
                    <strong>${formatPrice(item.lineTotal)}</strong>
                    <br>

                    <button class="btn btn-link text-danger p-0 mt-1"
                            data-action="remove">
                        Remove
                    </button>
                </div>
            </div>
        `;
    }).join("");

    document.getElementById("totalItems").textContent =
        cart.totalItems;

    document.getElementById("subtotal").textContent =
        formatPrice(cart.subtotal);

    document.getElementById("grandTotal").textContent =
        formatPrice(cart.subtotal);
}

// Increase, decrease and remove products
cartItemsContainer.addEventListener("click", async event => {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    const row = button.closest("[data-product-id]");

    if (!row) return;

    const productId = Number(row.dataset.productId);
    const action = button.dataset.action;

    try {
        if (action === "remove") {
            await cartRequest(
                `${API_BASE_URL}/items/${productId}`,
                { method: "DELETE" }
            );
        } else {
            const quantityText =
                row.querySelector(".quantity-control span").textContent;

            const currentQuantity = Number(quantityText);

            const newQuantity = action === "increase"
                ? currentQuantity + 1
                : currentQuantity - 1;

            await cartRequest(
                `${API_BASE_URL}/items/${productId}`,
                {
                    method: "PUT",
                    body: JSON.stringify({
                        productId: productId,
                        quantity: newQuantity
                    })
                }
            );
        }

        await loadCart();

    } catch (error) {
        showMessage(error.message);
    }
});

// Clear cart
const clearCartBtn = document.getElementById("clearCartBtn");

if (clearCartBtn) {
    clearCartBtn.addEventListener("click", async () => {
        if (!confirm("Are you sure you want to clear your cart?")) {
            return;
        }

        try {
            await cartRequest(API_BASE_URL, {
                method: "DELETE"
            });

            await loadCart();

            showMessage(
                "Your cart has been cleared.",
                "success"
            );

        } catch (error) {
            showMessage(error.message);
        }
    });
}

// Logout is handled by customer-navbar.js.
// Do not attach another listener to the removed logoutBtn element.

loadCart();
