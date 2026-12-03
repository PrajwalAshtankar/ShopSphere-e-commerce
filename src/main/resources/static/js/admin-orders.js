
const API_BASE_URL = "/api/admin/orders";

let allOrders = [];

document.addEventListener("DOMContentLoaded", () => {
    loadOrders();

    document.getElementById("orderSearch")
        .addEventListener("input", filterOrders);

    document.getElementById("orderStatusFilter")
        .addEventListener("change", filterOrders);

    document.getElementById("paymentStatusFilter")
        .addEventListener("change", filterOrders);
});

function getAuthHeaders() {
    const token = localStorage.getItem("jwtToken");

    if (!token) {
        throw new Error("Admin authentication token not found. Please log in again.");
    }

    return {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
    };
}

async function loadOrders() {
    const tbody = document.getElementById("ordersTableBody");

    tbody.innerHTML = `
        <tr>
            <td colspan="9" class="text-center py-4">Loading orders...</td>
        </tr>
    `;

    try {
        const response = await fetch(API_BASE_URL, {
            method: "GET",
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        const data = await response.json();

        allOrders = Array.isArray(data) ? data : [];

        updateOrderStatistics(allOrders);
        displayOrders(allOrders);

    } catch (error) {
        console.error("Error loading orders:", error);

        tbody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center text-danger py-4">
                    ${escapeHtml(error.message)}
                </td>
            </tr>
        `;

        updateOrderStatistics([]);
    }
}

function updateOrderStatistics(orders) {
    document.getElementById("totalOrders").textContent = orders.length;

    document.getElementById("placedOrders").textContent =
        orders.filter(order => order.status === "PLACED").length;

    document.getElementById("processingOrders").textContent =
        orders.filter(order => order.status === "PROCESSING").length;

    document.getElementById("deliveredOrders").textContent =
        orders.filter(order => order.status === "DELIVERED").length;
}

function displayOrders(orders) {
    const tbody = document.getElementById("ordersTableBody");

    if (!orders.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center py-4">
                    No orders found.
                </td>
            </tr>
        `;

        document.getElementById("ordersCount").textContent =
            "Showing 0 orders";

        return;
    }

    tbody.innerHTML = orders.map(order => `
        <tr>
            <td>${escapeHtml(order.orderId)}</td>

            <td>
                <strong>${escapeHtml(order.orderNumber)}</strong>
            </td>

            <td>${escapeHtml(order.fullName)}</td>

            <td>${formatDate(order.createdAt)}</td>

            <td>${Array.isArray(order.items) ? order.items.length : 0}</td>

            <td>${formatCurrency(order.totalAmount)}</td>

            <td>
                <span class="badge ${getPaymentBadgeClass(order.paymentStatus)}">
                    ${escapeHtml(order.paymentStatus)}
                </span>
            </td>

            <td>
                ${getStatusDropdown(order)}
            </td>

            <td>
                <button class="btn btn-sm btn-outline-primary"
                        onclick="viewOrderDetails(${Number(order.orderId)})">
                    View
                </button>
            </td>
        </tr>
    `).join("");

    document.getElementById("ordersCount").textContent =
        `Showing ${orders.length} orders`;
}

function getStatusDropdown(order) {
    const statuses = [
        "PLACED",
        "CONFIRMED",
        "PROCESSING",
        "SHIPPED",
        "DELIVERED",
        "CANCELLED"
    ];

    const terminal = ["DELIVERED", "CANCELLED"].includes(order.status);

    if (terminal) {
        return `
            <span class="badge ${getStatusBadgeClass(order.status)}">
                ${escapeHtml(order.status)}
            </span>
        `;
    }

    return `
        <select class="form-select form-select-sm"
                style="min-width: 140px;"
                onchange="updateOrderStatus(${Number(order.orderId)}, this.value, this)"
                aria-label="Update order status">
            ${statuses.map(status => `
                <option value="${status}"
                    ${status === order.status ? "selected" : ""}
                    ${status === "PLACED" || status === "CANCELLED" ? "disabled" : ""}>
                    ${status}
                </option>
            `).join("")}
        </select>
    `;
}

async function updateOrderStatus(orderId, newStatus, selectElement) {
    const order = allOrders.find(item => Number(item.orderId) === orderId);

    if (!order || !newStatus) {
        return;
    }

    const previousStatus = order.status;

    if (!confirm(`Change order ${order.orderNumber} from ${previousStatus} to ${newStatus}?`)) {
        selectElement.value = previousStatus;
        return;
    }

    selectElement.disabled = true;

    try {
        const response = await fetch(`${API_BASE_URL}/${orderId}/status`, {
            method: "PATCH",
            headers: getAuthHeaders(),
            body: JSON.stringify({
                status: newStatus
            })
        });

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        const updatedOrder = await response.json();

        const index = allOrders.findIndex(
            item => Number(item.orderId) === orderId
        );

        if (index !== -1) {
            allOrders[index] = updatedOrder;
        }

        updateOrderStatistics(allOrders);
        filterOrders();

        alert(`Order status updated to ${newStatus}.`);

    } catch (error) {
        console.error("Status update failed:", error);
        alert(error.message);
        selectElement.value = previousStatus;
        selectElement.disabled = false;
    }
}

async function viewOrderDetails(orderId) {
    const content = document.getElementById("orderDetailsContent");

    content.innerHTML = "Loading order details...";

    const modal = bootstrap.Modal.getOrCreateInstance(
        document.getElementById("orderDetailsModal")
    );

    modal.show();

    try {
        const response = await fetch(`${API_BASE_URL}/${orderId}`, {
            method: "GET",
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        const order = await response.json();

        content.innerHTML = `
            <div class="row g-3 mb-4">
                <div class="col-md-6">
                    <h6>Order Number</h6>
                    <p>${escapeHtml(order.orderNumber)}</p>
                </div>

                <div class="col-md-6">
                    <h6>Order Date</h6>
                    <p>${formatDate(order.createdAt)}</p>
                </div>

                <div class="col-md-6">
                    <h6>Customer</h6>
                    <p>${escapeHtml(order.fullName)}</p>
                </div>

                <div class="col-md-6">
                    <h6>Phone</h6>
                    <p>${escapeHtml(order.phone)}</p>
                </div>

                <div class="col-md-12">
                    <h6>Delivery Address</h6>
                    <p>
                        ${escapeHtml(order.addressLine)},
                        ${escapeHtml(order.city)},
                        ${escapeHtml(order.state)},
                        ${escapeHtml(order.postalCode)},
                        ${escapeHtml(order.country)}
                    </p>
                </div>

                <div class="col-md-6">
                    <h6>Order Status</h6>
                    <span class="badge ${getStatusBadgeClass(order.status)}">
                        ${escapeHtml(order.status)}
                    </span>
                </div>

                <div class="col-md-6">
                    <h6>Payment</h6>
                    <p>
                        ${escapeHtml(order.paymentMethod)}
                        -
                        ${escapeHtml(order.paymentStatus)}
                    </p>
                </div>
            </div>

            <h6>Ordered Products</h6>

            <div class="table-responsive">
                <table class="table table-bordered align-middle">
                    <thead class="table-light">
                        <tr>
                            <th>Product</th>
                            <th>SKU</th>
                            <th>Price</th>
                            <th>Quantity</th>
                            <th>Total</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${(order.items || []).map(item => `
                            <tr>
                                <td>${escapeHtml(item.productName)}</td>
                                <td>${escapeHtml(item.sku)}</td>
                                <td>${formatCurrency(item.price)}</td>
                                <td>${escapeHtml(item.quantity)}</td>
                                <td>${formatCurrency(item.lineTotal)}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>

            <div class="text-end mt-3">
                <p>Subtotal: <strong>${formatCurrency(order.subtotal)}</strong></p>
                <p>Shipping: <strong>${formatCurrency(order.shippingFee)}</strong></p>
                <h5>
                    Total: ${formatCurrency(order.totalAmount)}
                </h5>
            </div>
        `;

    } catch (error) {
        console.error("Order details error:", error);

        content.innerHTML = `
            <div class="alert alert-danger">
                ${escapeHtml(error.message)}
            </div>
        `;
    }
}

function filterOrders() {
    const keyword = document.getElementById("orderSearch")
        .value.trim().toLowerCase();

    const status = document.getElementById("orderStatusFilter").value;
    const payment = document.getElementById("paymentStatusFilter").value;

    const filteredOrders = allOrders.filter(order => {
        const matchesKeyword =
            String(order.orderNumber || "").toLowerCase().includes(keyword) ||
            String(order.fullName || "").toLowerCase().includes(keyword);

        const matchesStatus = !status || order.status === status;
        const matchesPayment = !payment || order.paymentStatus === payment;

        return matchesKeyword && matchesStatus && matchesPayment;
    });

    displayOrders(filteredOrders);
}

function resetOrderFilters() {
    document.getElementById("orderSearch").value = "";
    document.getElementById("orderStatusFilter").value = "";
    document.getElementById("paymentStatusFilter").value = "";

    displayOrders(allOrders);
}

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(Number(amount) || 0);
}

function formatDate(dateValue) {
    if (!dateValue) return "-";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleString("en-IN");
}

function getStatusBadgeClass(status) {
    const classes = {
        PLACED: "bg-primary",
        CONFIRMED: "bg-info text-dark",
        PROCESSING: "bg-warning text-dark",
        SHIPPED: "bg-secondary",
        DELIVERED: "bg-success",
        CANCELLED: "bg-danger"
    };

    return classes[status] || "bg-secondary";
}

function getPaymentBadgeClass(status) {
    const classes = {
        PENDING: "bg-warning text-dark",
        PAID: "bg-success",
        FAILED: "bg-danger",
        REFUNDED: "bg-info text-dark"
    };

    return classes[status] || "bg-secondary";
}

async function getErrorMessage(response) {
    try {
        const data = await response.json();
        return data.message || data.error || `Request failed (${response.status})`;
    } catch {
        return `Request failed (${response.status})`;
    }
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
