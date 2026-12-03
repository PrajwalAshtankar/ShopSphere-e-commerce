
/* ==========================================
   ShopSphere - Admin Customer Management
========================================== */

// Pagination
let customerCurrentPage = 0;
let customerPageSize = 10;
let customerTotalPages = 0;

// Sorting
let customerSortBy = "createdAt";
let customerSortDirection = "desc";

// ==========================================
// Authenticated API Request Helper
// ==========================================

async function customerAdminFetch(url, options = {}) {

    const token = localStorage.getItem("jwtToken");

    if (!token) {
        alert("Please login as ADMIN to continue.");
        window.location.href = "/login";
        throw new Error("Authentication token is missing.");
    }

    const headers = new Headers(options.headers || {});
    headers.set("Authorization", `Bearer ${token}`);

    const response = await fetch(url, {
        ...options,
        headers
    });

    if (response.status === 401) {
        localStorage.removeItem("jwtToken");
        alert("Your session has expired. Please login again.");
        window.location.href = "/login";
        throw new Error("Unauthorized.");
    }

    if (response.status === 403) {
        alert("Access denied. ADMIN role required.");
        throw new Error("Forbidden.");
    }

    return response;
}

// ==========================================
// Read API Error Response
// ==========================================

async function readCustomerResponse(response) {

    const text = await response.text();

    if (!text) return {};

    try {
        return JSON.parse(text);
    } catch {
        return { message: text };
    }
}

// ==========================================
// Page Initialization
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const pageSizeSelect = document.getElementById("pageSize");

    if (pageSizeSelect) {
        pageSizeSelect.value = String(customerPageSize);
    }

    loadCustomerStatistics();
    loadCustomers();

});

// ==========================================
// Load Customer Statistics
// ==========================================

async function loadCustomerStatistics() {

    try {

        const [allResponse, activeResponse, blockedResponse] =
            await Promise.all([

                customerAdminFetch(
                    "/api/admin/customers?size=1"
                ),

                customerAdminFetch(
                    "/api/admin/customers?enabled=true&size=1"
                ),

                customerAdminFetch(
                    "/api/admin/customers?enabled=false&size=1"
                )

            ]);

        if (!allResponse.ok ||
            !activeResponse.ok ||
            !blockedResponse.ok) {

            throw new Error("Unable to load customer statistics.");
        }

        const allData = await allResponse.json();
        const activeData = await activeResponse.json();
        const blockedData = await blockedResponse.json();

        document.getElementById("totalCustomers").textContent =
            allData.totalElements ?? 0;

        document.getElementById("activeCustomers").textContent =
            activeData.totalElements ?? 0;

        document.getElementById("blockedCustomers").textContent =
            blockedData.totalElements ?? 0;

    } catch (error) {

        console.error("Customer Statistics Error:", error);

    }
}

// ==========================================
// Load Customers
// ==========================================

async function loadCustomers() {

    const tableBody = document.getElementById("customerTableBody");

    if (!tableBody) return;

    tableBody.innerHTML = `
        <tr>
            <td colspan="7" class="text-center">
                Loading customers...
            </td>
        </tr>
    `;

    try {

        const keyword =
            document.getElementById("searchKeyword")?.value.trim() || "";

        const enabled =
            document.getElementById("statusFilter")?.value || "";

        const params = new URLSearchParams();

        params.append("page", customerCurrentPage);
        params.append("size", customerPageSize);
        params.append("sortBy", customerSortBy);
        params.append("direction", customerSortDirection);

        if (keyword) {
            params.append("keyword", keyword);
        }

        if (enabled !== "") {
            params.append("enabled", enabled);
        }

        const response = await customerAdminFetch(
            `/api/admin/customers?${params.toString()}`
        );

        if (!response.ok) {

            const errorData = await readCustomerResponse(response);

            throw new Error(
                errorData.message || "Unable to fetch customers."
            );
        }

        const result = await response.json();

        if (result.totalPages > 0 &&
            customerCurrentPage >= result.totalPages) {

            customerCurrentPage = result.totalPages - 1;
            await loadCustomers();
            return;
        }

        customerTotalPages = result.totalPages || 0;

        displayCustomers(result.content || []);

        updateCustomerPagination(result);

    } catch (error) {

        console.error("Customer Loading Error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-danger">
                    Failed to load customers.
                </td>
            </tr>
        `;

        alert(error.message);
    }
}

// ==========================================
// Display Customers
// ==========================================


// ==========================================
// Display Customers with Block / Unblock
// ==========================================

function displayCustomers(customers) {

    const tableBody = document.getElementById("customerTableBody");

    if (!tableBody) return;

    if (customers.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center">
                    No customers found.
                </td>
            </tr>
        `;

        return;
    }

    tableBody.innerHTML = customers.map(customer => {

        const statusBadge = customer.enabled
            ? `<span class="badge bg-success">Active</span>`
            : `<span class="badge bg-danger">Blocked</span>`;

        const mobile = customer.mobileNumber || "Not provided";

        const registeredDate = customer.createdAt
            ? new Date(customer.createdAt).toLocaleDateString("en-IN")
            : "N/A";

        const actionButton = customer.enabled
            ? `
                <button
                    class="btn btn-sm btn-danger"
                    onclick="changeCustomerStatus(${customer.id}, false)">
                    <i class="bi bi-lock"></i> Block
                </button>
              `
            : `
                <button
                    class="btn btn-sm btn-success"
                    onclick="changeCustomerStatus(${customer.id}, true)">
                    <i class="bi bi-unlock"></i> Unblock
                </button>
              `;

        return `
            <tr>
                <td>${customer.id}</td>
                <td>${escapeCustomerHtml(customer.fullName)}</td>
                <td>${escapeCustomerHtml(customer.email)}</td>
                <td>${escapeCustomerHtml(mobile)}</td>
                <td>${registeredDate}</td>
                <td>${statusBadge}</td>
                <td>
                    <button
                        class="btn btn-sm btn-info"
                        onclick="viewCustomer(${customer.id})">
                        View
                    </button>

                    ${actionButton}
                </td>
            </tr>
        `;

    }).join("");

}


// ==========================================
// Search Customers
// ==========================================

function searchCustomers() {

    customerCurrentPage = 0;

    loadCustomers();
}

// ==========================================
// Reset Search
// ==========================================

function resetCustomerSearch() {

    document.getElementById("searchKeyword").value = "";
    document.getElementById("statusFilter").value = "";

    customerCurrentPage = 0;

    loadCustomers();
}

// ==========================================
// Pagination
// ==========================================

function updateCustomerPagination(result) {

    const info = document.getElementById("paginationInfo");
    const pageInfo = document.getElementById("pageInfo");

    const previousButton =
        document.getElementById("previousPage");

    const nextButton =
        document.getElementById("nextPage");

    if (!info || !pageInfo ||
        !previousButton || !nextButton) {
        return;
    }

    const totalElements = result.totalElements || 0;
    const responsePage = result.number || 0;
    const responseSize = result.size || customerPageSize;

    const start = totalElements === 0
        ? 0
        : responsePage * responseSize + 1;

    const end = Math.min(
        (responsePage + 1) * responseSize,
        totalElements
    );

    info.textContent =
        `Showing ${start}–${end} of ${totalElements} customers`;

    pageInfo.textContent =
        `Page ${totalElements === 0 ? 0 : responsePage + 1} of ${result.totalPages}`;

    previousButton.disabled = responsePage === 0;

    nextButton.disabled =
        totalElements === 0 ||
        responsePage >= result.totalPages - 1;
}

function previousCustomerPage() {

    if (customerCurrentPage > 0) {

        customerCurrentPage--;

        loadCustomers();
    }
}

function nextCustomerPage() {

    if (customerCurrentPage + 1 < customerTotalPages) {

        customerCurrentPage++;

        loadCustomers();
    }
}

function changeCustomerPageSize() {

    const select = document.getElementById("pageSize");

    if (!select) return;

    customerPageSize = Number(select.value);

    customerCurrentPage = 0;

    loadCustomers();
}

// ==========================================
// Escape HTML
// ==========================================

function escapeCustomerHtml(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"

    })[character]);
}

// ==========================================
// Customer Details - Next Step
// ==========================================


// ==========================================
// View Customer Details
// ==========================================

async function viewCustomer(customerId) {

    const modalElement =
        document.getElementById("customerDetailsModal");

    const modal = bootstrap.Modal.getOrCreateInstance(modalElement);

    const loading = document.getElementById("customerDetailsLoading");
    const content = document.getElementById("customerDetailsContent");
    const errorBox = document.getElementById("customerDetailsError");

    // Reset modal
    loading.style.display = "block";
    content.style.display = "none";
    errorBox.style.display = "none";
    errorBox.textContent = "";

    modal.show();

    try {

        // Fetch customer details and order history
        const [detailsResponse, ordersResponse] = await Promise.all([

            customerAdminFetch(
                `/api/admin/customers/${customerId}/details`
            ),

            customerAdminFetch(
                `/api/admin/customers/${customerId}/orders`
            )

        ]);

        if (!detailsResponse.ok) {
            throw new Error("Unable to load customer details.");
        }

        if (!ordersResponse.ok) {
            throw new Error("Unable to load customer order history.");
        }

        const details = await detailsResponse.json();
        const orders = await ordersResponse.json();

        displayCustomerDetails(details);
        displayCustomerOrderHistory(orders);

        loading.style.display = "none";
        content.style.display = "block";

    } catch (error) {

        console.error("Customer Details Error:", error);

        loading.style.display = "none";
        errorBox.style.display = "block";
        errorBox.textContent =
            error.message || "Something went wrong.";

    }
}

// ==========================================
// Display Customer Profile and Statistics
// ==========================================

function displayCustomerDetails(details) {

    const customer = details.customer;

    document.getElementById("detailCustomerId").textContent =
        customer.id ?? "-";

    document.getElementById("detailCustomerName").textContent =
        customer.fullName ?? "-";

    document.getElementById("detailCustomerEmail").textContent =
        customer.email ?? "-";

    document.getElementById("detailCustomerMobile").textContent =
        customer.mobileNumber || "Not provided";

    document.getElementById("detailCustomerDate").textContent =
        customer.createdAt
            ? new Date(customer.createdAt).toLocaleDateString("en-IN")
            : "N/A";

    document.getElementById("detailCustomerStatus").innerHTML =
        customer.enabled
            ? '<span class="badge bg-success">Active</span>'
            : '<span class="badge bg-danger">Blocked</span>';

    document.getElementById("detailTotalOrders").textContent =
        details.totalOrders ?? 0;

    const spending = Number(details.totalSpending ?? 0);

    document.getElementById("detailTotalSpending").textContent =
        spending.toLocaleString("en-IN", {
            style: "currency",
            currency: "INR"
        });

    document.getElementById("detailTotalItems").textContent =
        details.totalItemsPurchased ?? 0;
}

// ==========================================
// Display Customer Order History
// ==========================================

function displayCustomerOrderHistory(orders) {

    const tableBody =
        document.getElementById("customerOrderHistoryBody");

    if (!Array.isArray(orders) || orders.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="4" class="text-center">
                    No orders found for this customer.
                </td>
            </tr>
        `;

        return;
    }

    tableBody.innerHTML = orders.map(order => {

        const status = escapeCustomerHtml(order.status || "N/A");

        const statusClass = getCustomerOrderStatusClass(order.status);

        const date = order.createdAt
            ? new Date(order.createdAt).toLocaleDateString("en-IN")
            : "N/A";

        const amount = Number(order.totalAmount ?? 0)
            .toLocaleString("en-IN", {
                style: "currency",
                currency: "INR"
            });

        return `
            <tr>
                <td>${escapeCustomerHtml(order.orderNumber)}</td>
                <td>${date}</td>
                <td>
                    <span class="badge ${statusClass}">
                        ${status}
                    </span>
                </td>
                <td>${amount}</td>
            </tr>
        `;

    }).join("");
}

// ==========================================
// Order Status Badge Styling
// ==========================================

function getCustomerOrderStatusClass(status) {

    switch (status) {

        case "PENDING":
            return "bg-warning text-dark";

        case "CONFIRMED":
            return "bg-info text-dark";

        case "PROCESSING":
            return "bg-primary";

        case "SHIPPED":
            return "bg-primary";

        case "DELIVERED":
            return "bg-success";

        case "CANCELLED":
            return "bg-danger";

        default:
            return "bg-secondary";
    }
}

// ==========================================
// Block / Unblock Customer
// ==========================================

async function changeCustomerStatus(customerId, shouldEnable) {

    const action = shouldEnable ? "unblock" : "block";

    const confirmed = confirm(
        `Are you sure you want to ${action} this customer?`
    );

    if (!confirmed) {
        return;
    }

    try {

        const response = await customerAdminFetch(
            `/api/admin/customers/${customerId}/${action}`,
            {
                method: "PATCH"
            }
        );

        if (!response.ok) {

            const errorData = await readCustomerResponse(response);

            throw new Error(
                errorData.message ||
                `Unable to ${action} customer.`
            );
        }

        alert(
            shouldEnable
                ? "Customer unblocked successfully!"
                : "Customer blocked successfully!"
        );

        // Refresh customer table and dashboard statistics
        await Promise.all([
            loadCustomers(),
            loadCustomerStatistics()
        ]);

    } catch (error) {

        console.error("Customer Status Update Error:", error);

        alert(error.message || "Something went wrong.");

    }
}

