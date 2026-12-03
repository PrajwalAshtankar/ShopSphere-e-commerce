
document.addEventListener("DOMContentLoaded", loadOrderDetails);

async function loadOrderDetails() {

    const token = localStorage.getItem("jwtToken");

    if (!token) {
        window.location.href = "/login";
        return;
    }

    const pathParts = window.location.pathname.split("/");
    const orderId = pathParts[pathParts.length - 1];

    if (!/^\d+$/.test(orderId)) {
        showError("Invalid order ID.");
        return;
    }

    try {

        const response = await fetch(`/api/orders/${orderId}`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (response.status === 401 || response.status === 403) {
            throw new Error("Your session has expired. Please login again.");
        }

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.message || "Unable to load order details.");
        }

        const order = await response.json();

        displayOrderDetails(order);

    } catch (error) {

        console.error("Order Details Error:", error);
        showError(error.message);

        if (error.message.includes("session has expired")) {
            localStorage.removeItem("jwtToken");
            window.location.href = "/login";
        }

    } finally {
        document.getElementById("loading").classList.add("d-none");
    }
}

// Display order details
function displayOrderDetails(order) {

    document.getElementById("orderContent").classList.remove("d-none");

    document.getElementById("orderNumber").textContent =
        `Order Number: ${order.orderNumber}`;

    document.getElementById("orderStatus").innerHTML =
        getStatusBadge(order.status);

    document.getElementById("orderDate").textContent =
        new Date(order.createdAt).toLocaleString("en-IN");

    document.getElementById("paymentMethod").textContent =
        order.paymentMethod;

    document.getElementById("paymentStatus").innerHTML =
        getPaymentBadge(order.paymentStatus);

    document.getElementById("subtotal").textContent =
        formatPrice(order.subtotal);

    document.getElementById("shippingFee").textContent =
        formatPrice(order.shippingFee);

    document.getElementById("totalAmount").textContent =
        formatPrice(order.totalAmount);

    // Delivery information
    document.getElementById("deliveryName").textContent =
        order.fullName;

    document.getElementById("deliveryAddress").textContent =
        `${order.addressLine}, ${order.city}, ${order.state}, ${order.postalCode}, ${order.country}`;

    document.getElementById("deliveryPhone").textContent =
        `Phone: ${order.phone}`;

    // Purchased products
    const itemsContainer = document.getElementById("orderItems");

    itemsContainer.innerHTML = order.items.map(item => {

        const imageUrl = safeImageUrl(item.imageUrl);

        const image = imageUrl
            ? `<img src="${escapeHtml(imageUrl)}"
                    alt="${escapeHtml(item.productName)}"
                    class="rounded border"
                    style="width:80px;height:80px;object-fit:contain;">`
            : `<div class="border rounded d-flex align-items-center justify-content-center"
                    style="width:80px;height:80px;">
                    No Image
               </div>`;

        return `
            <div class="d-flex flex-wrap align-items-center gap-3 py-3 border-bottom">

                ${image}

                <div class="flex-grow-1">
                    <h6 class="mb-1">
                        ${escapeHtml(item.productName)}
                    </h6>

                    <small class="text-muted">
                        SKU: ${escapeHtml(item.sku)}
                    </small>

                    <p class="text-muted mb-0">
                        Quantity: ${Number(item.quantity)}
                    </p>
                </div>

                <div class="fw-semibold">
                    ${formatPrice(item.lineTotal)}
                </div>

            </div>
        `;

    }).join("");
}

// Status badge
function getStatusBadge(status) {

    const colors = {
        PLACED: "primary",
        CONFIRMED: "info",
        PROCESSING: "warning",
        SHIPPED: "info",
        DELIVERED: "success",
        CANCELLED: "danger"
    };

    const color = colors[status] || "secondary";

    return `
        <span class="badge bg-${color} fs-6">
            ${escapeHtml(status)}
        </span>
    `;
}

// Payment badge
function getPaymentBadge(status) {

    const colors = {
        PENDING: "warning text-dark",
        PAID: "success",
        FAILED: "danger",
        REFUNDED: "info"
    };

    const color = colors[status] || "secondary";

    return `
        <span class="badge bg-${color}">
            ${escapeHtml(status)}
        </span>
    `;
}

// Currency formatting
function formatPrice(value) {

    return Number(value || 0).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });
}

// Validate image URL
function safeImageUrl(value) {

    try {
        const url = new URL(value, window.location.origin);

        return ["http:", "https:"].includes(url.protocol)
            ? url.href
            : null;

    } catch {
        return null;
    }
}

// Escape HTML
function escapeHtml(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Display error
function showError(message) {

    document.getElementById("messageArea").innerHTML = `
        <div class="alert alert-danger">
            ${escapeHtml(message)}

            <div class="mt-3">
                <a href="/my-orders" class="btn btn-outline-danger btn-sm">
                    Back to My Orders
                </a>
            </div>
        </div>
    `;
}
