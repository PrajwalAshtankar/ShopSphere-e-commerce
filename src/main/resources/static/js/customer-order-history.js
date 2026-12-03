
document.addEventListener("DOMContentLoaded", loadMyOrders);

async function loadMyOrders() {

    const token = localStorage.getItem("jwtToken");

    if (!token) {
        window.location.href = "/login";
        return;
    }

    const loading = document.getElementById("loading");
    const emptyOrders = document.getElementById("emptyOrders");
    const ordersContainer = document.getElementById("ordersContainer");
    const tableBody = document.getElementById("ordersTableBody");

    try {

        const response = await fetch("/api/orders/my-orders", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (response.status === 401 || response.status === 403) {
            throw new Error("Your session has expired. Please login again.");
        }

        if (!response.ok) {
            throw new Error("Unable to load your orders.");
        }

        const orders = await response.json();

        loading.classList.add("d-none");

        if (!orders || orders.length === 0) {
            emptyOrders.classList.remove("d-none");
            return;
        }

        ordersContainer.classList.remove("d-none");

        tableBody.innerHTML = orders.map(order => {

            const orderDate = new Date(order.createdAt)
                .toLocaleDateString("en-IN");

            const status = getStatusBadge(order.status);
            const payment = getPaymentBadge(order.paymentStatus);

            return `
                <tr>
                    <td>
                        <strong>${escapeHtml(order.orderNumber)}</strong>
                    </td>

                    <td>${escapeHtml(orderDate)}</td>

                    <td>${order.items.length} product(s)</td>

                    <td class="fw-semibold">
                        ${formatPrice(order.totalAmount)}
                    </td>

                    <td>${status}</td>

                    <td>${payment}</td>

                    <td>
                        <a href="/my-orders/${Number(order.orderId)}"
                           class="btn btn-outline-primary btn-sm">
                            View Details
                        </a>
                    </td>
                </tr>
            `;

        }).join("");

    } catch (error) {

        loading.classList.add("d-none");

        document.getElementById("messageArea").innerHTML = `
            <div class="alert alert-danger">
                ${escapeHtml(error.message)}
            </div>
        `;

        if (error.message.includes("session has expired")) {
            localStorage.removeItem("jwtToken");
            window.location.href = "/login";
        }

        console.error("Order History Error:", error);
    }
}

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
        <span class="badge bg-${color}">
            ${escapeHtml(status)}
        </span>
    `;
}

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

function formatPrice(value) {

    return Number(value || 0).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });
}

function escapeHtml(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}
