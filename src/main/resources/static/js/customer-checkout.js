
const CART_API = "/api/cart";
const CHECKOUT_API = "/api/orders/checkout";

const SHIPPING_FEE = 50;

const checkoutLoading = document.getElementById("checkoutLoading");
const checkoutContent = document.getElementById("checkoutContent");
const checkoutItems = document.getElementById("checkoutItems");
const checkoutForm = document.getElementById("checkoutForm");
const placeOrderBtn = document.getElementById("placeOrderBtn");
const messageArea = document.getElementById("messageArea");

let currentCart = null;

function getToken() {
    return localStorage.getItem("jwtToken");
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

function showMessage(message, type = "danger") {
    messageArea.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show">
            ${escapeHtml(message)}
            <button type="button"
                    class="btn-close"
                    data-bs-dismiss="alert"></button>
        </div>`;
}

async function apiRequest(url, options = {}) {
    const token = getToken();

    if (!token) {
        window.location.href = "/login";
        throw new Error("Please login to continue.");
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
        throw new Error("Your session may have expired. Please login again.");
    }

    if (response.status === 204) {
        return null;
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data.message ||
            data.error ||
            `Request failed (${response.status})`
        );
    }

    return data;
}

// Load cart and display checkout summary
async function loadCheckout() {
    checkoutLoading.classList.remove("d-none");
    checkoutContent.classList.add("d-none");

    try {
        currentCart = await apiRequest(CART_API);

        if (!currentCart.items || currentCart.items.length === 0) {
            showMessage("Your cart is empty. Add products before checkout.", "warning");

            setTimeout(() => {
                window.location.href = "/cart";
            }, 2000);

            return;
        }

        renderCheckoutSummary(currentCart);

        checkoutContent.classList.remove("d-none");

    } catch (error) {
        showMessage(error.message);
    } finally {
        checkoutLoading.classList.add("d-none");
    }
}

// Render products and price summary
function renderCheckoutSummary(cart) {
    checkoutItems.innerHTML = cart.items.map(item => {
        const imageUrl = safeImageUrl(item.imageUrl);

        const image = imageUrl
            ? `<img src="${escapeHtml(imageUrl)}"
                    class="checkout-product-image"
                    alt="${escapeHtml(item.productName)}">`
            : `<div class="checkout-product-image bg-light
                          d-flex align-items-center
                          justify-content-center">
                    No Image
               </div>`;

        return `
            <div class="d-flex align-items-center gap-3 mb-3">
                ${image}

                <div class="flex-grow-1">
                    <h6 class="mb-1">
                        ${escapeHtml(item.productName)}
                    </h6>

                    <small class="text-muted">
                        Quantity: ${Number(item.quantity)}
                    </small>
                </div>

                <strong>
                    ${formatPrice(item.lineTotal)}
                </strong>
            </div>
        `;
    }).join("");

    const subtotal = Number(cart.subtotal || 0);
    const grandTotal = subtotal + SHIPPING_FEE;

    document.getElementById("summaryTotalItems").textContent =
        cart.totalItems;

    document.getElementById("summarySubtotal").textContent =
        formatPrice(subtotal);

    document.getElementById("summaryShipping").textContent =
        formatPrice(SHIPPING_FEE);

    document.getElementById("summaryGrandTotal").textContent =
        formatPrice(grandTotal);
}

// Place order
checkoutForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (!checkoutForm.checkValidity()) {
        checkoutForm.reportValidity();
        return;
    }

    if (!currentCart || !currentCart.items.length) {
        showMessage("Your cart is empty.");
        return;
    }

    const requestData = {
        fullName: document.getElementById("fullName").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        addressLine: document.getElementById("addressLine").value.trim(),
        city: document.getElementById("city").value.trim(),
        state: document.getElementById("state").value.trim(),
        postalCode: document.getElementById("postalCode").value.trim(),
        country: document.getElementById("country").value.trim(),
        paymentMethod: document.querySelector(
            'input[name="paymentMethod"]:checked'
        ).value
    };

    placeOrderBtn.disabled = true;
    placeOrderBtn.textContent = "Placing Order...";

    try {
        const order = await apiRequest(CHECKOUT_API, {
            method: "POST",
            body: JSON.stringify(requestData)
        });

        checkoutContent.classList.add("d-none");

        const orderNumber = order.orderNumber || "Confirmed";

        messageArea.innerHTML = `
            <div class="text-center bg-white rounded shadow-sm p-5">
                <div class="text-success mb-3">
                    <span style="font-size: 55px;">✓</span>
                </div>

                <h2 class="fw-bold text-success">
                    Order Placed Successfully!
                </h2>

                <p class="mt-3">
                    Thank you for shopping with ShopSphere.
                </p>

                <p>
                    Order Number:
                    <strong>${escapeHtml(orderNumber)}</strong>
                </p>

                <p class="text-muted">
                    Payment Method: Cash on Delivery
                </p>

                <a href="/my-orders"
                   class="btn btn-primary mt-3">
                    View My Orders
                </a>

                <a href="/shop"
                   class="btn btn-outline-secondary mt-3 ms-2">
                    Continue Shopping
                </a>
            </div>
        `;

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    } catch (error) {
        showMessage(error.message);

        placeOrderBtn.disabled = false;
        placeOrderBtn.textContent = "Place Order";
    }
});

// Start checkout
loadCheckout();
