
// ==========================================
// ShopSphere - Admin Category Management
// ==========================================

let allCategories = [];


// ==========================================
// Authenticated API Request Helper
// ==========================================

async function adminFetch(url, options = {}) {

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
        throw new Error("Unauthorized. Please login again.");
    }

    if (response.status === 403) {
        alert("Access denied. Only an ADMIN can perform this action.");
        throw new Error("Forbidden: ADMIN role required.");
    }

    return response;
}


// ==========================================
// Page Initialization
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    loadCategories();
});


// ==========================================
// Load All Categories
// ==========================================

async function loadCategories() {

    const tableBody = document.getElementById("categoryTableBody");

    if (!tableBody) return;

    tableBody.innerHTML = `
        <tr>
            <td colspan="6" class="text-center">
                Loading categories...
            </td>
        </tr>
    `;

    try {

        const response = await adminFetch("/api/categories");

        if (!response.ok) {
            const errorData = await readResponse(response);
            throw new Error(errorData.message || "Unable to load categories.");
        }

        allCategories = await response.json();

        displayCategories(allCategories);

    } catch (error) {

        console.error("Category Loading Error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger">
                    Failed to load categories.
                </td>
            </tr>
        `;

        alert(error.message);
    }
}


// ==========================================
// Display Categories
// ==========================================

function displayCategories(categories) {

    const tableBody = document.getElementById("categoryTableBody");

    if (!tableBody) return;

    if (categories.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">
                    No categories found.
                </td>
            </tr>
        `;

        return;
    }

    tableBody.innerHTML = categories.map(category => {

        const statusBadge = category.active
            ? '<span class="badge bg-success">Active</span>'
            : '<span class="badge bg-secondary">Inactive</span>';

        const createdAt = category.createdAt
            ? new Date(category.createdAt).toLocaleDateString("en-IN")
            : "-";

        return `
            <tr>

                <td>${category.id}</td>

                <td>${escapeHtml(category.name)}</td>

                <td>
                    ${escapeHtml(category.description || "-")}
                </td>

                <td>${statusBadge}</td>

                <td>${escapeHtml(createdAt)}</td>

                <td>
                    <div class="d-flex gap-1 flex-wrap">

                        <button
                            class="btn btn-sm btn-warning"
                            onclick="editCategory(${category.id})">
                            Edit
                        </button>

                        <button
                            class="btn btn-sm ${category.active ? "btn-secondary" : "btn-success"}"
                            onclick="toggleCategoryStatus(${category.id})">
                            ${category.active ? "Deactivate" : "Activate"}
                        </button>

                        <button
                            class="btn btn-sm btn-danger"
                            onclick="deleteCategory(${category.id})">
                            Delete
                        </button>

                    </div>
                </td>

            </tr>
        `;

    }).join("");
}


// ==========================================
// Search Categories
// ==========================================

function filterCategories() {

    const keyword = document
        .getElementById("searchCategory")
        .value.trim()
        .toLowerCase();

    const filteredCategories = allCategories.filter(category =>

        category.name.toLowerCase().includes(keyword) ||

        (category.description || "").toLowerCase().includes(keyword)

    );

    displayCategories(filteredCategories);
}


// ==========================================
// Open Add Category Modal
// ==========================================

function openAddCategoryModal() {

    document.getElementById("categoryForm").reset();

    document.getElementById("categoryId").value = "";

    document.getElementById("categoryModalTitle").textContent =
        "Add Category";

    document.getElementById("categoryActive").value = "true";

    const modalElement = document.getElementById("categoryModal");

    const modal = bootstrap.Modal.getOrCreateInstance(modalElement);

    modal.show();
}


// ==========================================
// Add / Update Category
// ==========================================

async function saveCategory() {

    const categoryId = document.getElementById("categoryId").value;

    const category = {

        name: document.getElementById("categoryName").value.trim(),

        description: document
            .getElementById("categoryDescription")
            .value.trim(),

        active: document.getElementById("categoryActive").value === "true"

    };

    if (!category.name) {
        alert("Category name is required.");
        return;
    }

    try {

        const url = categoryId
            ? `/api/categories/${categoryId}`
            : "/api/categories";

        const method = categoryId ? "PUT" : "POST";

        const response = await adminFetch(url, {

            method: method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(category)

        });

        if (!response.ok) {

            const errorData = await readResponse(response);

            throw new Error(
                errorData.message || "Unable to save category."
            );
        }

        alert(
            categoryId
                ? "Category updated successfully!"
                : "Category added successfully!"
        );

        const modalElement = document.getElementById("categoryModal");

        bootstrap.Modal.getOrCreateInstance(modalElement).hide();

        await loadCategories();

    } catch (error) {

        console.error("Save Category Error:", error);
        alert(error.message);

    }
}


// ==========================================
// Edit Category
// ==========================================

async function editCategory(id) {

    try {

        const response = await adminFetch(`/api/categories/${id}`);

        if (!response.ok) {
            throw new Error("Unable to fetch category details.");
        }

        const category = await response.json();

        document.getElementById("categoryId").value = category.id;

        document.getElementById("categoryName").value =
            category.name || "";

        document.getElementById("categoryDescription").value =
            category.description || "";

        document.getElementById("categoryActive").value =
            String(category.active);

        document.getElementById("categoryModalTitle").textContent =
            "Edit Category";

        const modalElement = document.getElementById("categoryModal");

        bootstrap.Modal.getOrCreateInstance(modalElement).show();

    } catch (error) {

        console.error("Edit Category Error:", error);
        alert(error.message);

    }
}


// ==========================================
// Activate / Deactivate Category
// ==========================================

async function toggleCategoryStatus(id) {

    try {

        const getResponse = await adminFetch(`/api/categories/${id}`);

        if (!getResponse.ok) {
            throw new Error("Unable to fetch category details.");
        }

        const category = await getResponse.json();

        const newStatus = !category.active;

        const confirmed = confirm(
            `Are you sure you want to ${newStatus ? "activate" : "deactivate"} this category?`
        );

        if (!confirmed) return;

        const response = await adminFetch(`/api/categories/${id}`, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                name: category.name,
                description: category.description,
                active: newStatus

            })

        });

        if (!response.ok) {

            const errorData = await readResponse(response);

            throw new Error(
                errorData.message || "Unable to update category status."
            );
        }

        alert(
            newStatus
                ? "Category activated successfully!"
                : "Category deactivated successfully!"
        );

        await loadCategories();

    } catch (error) {

        console.error("Category Status Error:", error);
        alert(error.message);

    }
}


// ==========================================
// Delete Category
// ==========================================

async function deleteCategory(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    try {

        const response = await adminFetch(`/api/categories/${id}`, {

            method: "DELETE"

        });

        if (!response.ok) {

            const errorData = await readResponse(response);

            throw new Error(
                errorData.message ||
                "Unable to delete category. It may be linked to products."
            );
        }

        alert("Category deleted successfully!");

        await loadCategories();

    } catch (error) {

        console.error("Delete Category Error:", error);
        alert(error.message);

    }
}


// ==========================================
// Safely Read API Error
// ==========================================

async function readResponse(response) {

    const responseText = await response.text();

    if (!responseText) return {};

    try {
        return JSON.parse(responseText);
    } catch {
        return { message: responseText };
    }
}


// ==========================================
// Escape HTML
// ==========================================

function escapeHtml(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"

    })[character]);

}
