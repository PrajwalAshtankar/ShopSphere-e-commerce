
// ==========================================
// ShopSphere - Admin Product Management
// ==========================================

// Pagination
let currentPage = 0;
let pageSize = 10;
let totalPages = 0;

// Sorting
let sortBy = "createdAt";
let sortDirection = "desc";

// ==========================================
// Product Image Preview
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const imageInput = document.getElementById("productImageFile");

    if (imageInput) {
        imageInput.addEventListener("change", previewProductImage);
    }

});

function previewProductImage() {

    const fileInput = document.getElementById("productImageFile");
    const preview = document.getElementById("productImagePreview");
    const status = document.getElementById("imageUploadStatus");

    const file = fileInput.files[0];

    if (!file) return;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        alert("Only JPG, PNG and WEBP images are allowed.");
        fileInput.value = "";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        alert("Image size must not exceed 5 MB.");
        fileInput.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {
        preview.src = event.target.result;
        preview.classList.remove("d-none");
    };

    reader.readAsDataURL(file);

    status.textContent = "Image selected. It will upload when you save the product.";
    status.className = "small mt-2 text-success";
}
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

    loadProducts();
    loadCategories();

    const pageSizeSelect = document.getElementById("pageSize");

    if (pageSizeSelect) {
        pageSizeSelect.value = String(pageSize);
    }

});


// ==========================================
// Load Products
// ==========================================

async function loadProducts() {

    const tableBody = document.getElementById("productTableBody");

    if (!tableBody) return;

    tableBody.innerHTML = `
        <tr>
            <td colspan="9" class="text-center">
                Loading products...
            </td>
        </tr>
    `;

    try {

        const keyword =
            document.getElementById("searchKeyword")?.value.trim() || "";

        const categoryId =
            document.getElementById("categoryFilter")?.value || "";

        const params = new URLSearchParams();

        params.append("page", currentPage);
        params.append("size", pageSize);
        params.append("sortBy", sortBy);
        params.append("direction", sortDirection);

        if (keyword) {
            params.append("keyword", keyword);
        }

        if (categoryId) {
            params.append("categoryId", categoryId);
        }

        const response = await adminFetch(
            `/api/products/search?${params.toString()}`
        );

        if (!response.ok) {
            const errorData = await readResponse(response);
            throw new Error(
                errorData.message || "Unable to fetch products."
            );
        }

        const result = await response.json();

        if (result.totalPages > 0 && currentPage >= result.totalPages) {
            currentPage = result.totalPages - 1;
            await loadProducts();
            return;
        }

        totalPages = result.totalPages || 0;

        displayProducts(result.products || []);
        updatePagination(result);

    } catch (error) {

        console.error("Product Loading Error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center text-danger">
                    Failed to load products.
                </td>
            </tr>
        `;

        alert(error.message);
    }
}


// ==========================================
// Display Products
// ==========================================

function displayProducts(products) {

    const tableBody = document.getElementById("productTableBody");

    if (!tableBody) return;

    if (products.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center">
                    No products found.
                </td>
            </tr>
        `;

        return;
    }

    tableBody.innerHTML = products.map(product => {

        const stockStatus =
            product.stockQuantity === 0
                ? '<span class="badge bg-danger">Out of Stock</span>'
                : product.stockQuantity <= 5
                    ? '<span class="badge bg-warning text-dark">Low Stock</span>'
                    : '<span class="badge bg-success">In Stock</span>';

        const productStatus = product.active
            ? '<span class="badge bg-success">Active</span>'
            : '<span class="badge bg-secondary">Inactive</span>';

        return `
            <tr>

                <td>${product.id}</td>

                <td>${escapeHtml(product.name)}</td>

                <td>${escapeHtml(product.sku)}</td>

                <td>₹${Number(product.price).toFixed(2)}</td>

                <td>${product.stockQuantity}</td>

                <td>${stockStatus}</td>

                <td>
                    ${escapeHtml(product.categoryName || "Uncategorized")}
                </td>

                <td>${productStatus}</td>

                <td>
                    <div class="d-flex gap-1 flex-wrap">

                        <button
                            class="btn btn-sm btn-warning"
                            onclick="editProduct(${product.id})">
                            Edit
                        </button>

                        <button
                            class="btn btn-sm btn-danger"
                            onclick="deleteProduct(${product.id})">
                            Delete
                        </button>

                        <button
                            class="btn btn-sm btn-info"
                            onclick="updateStock(${product.id}, ${product.stockQuantity})">
                            Stock
                        </button>

                    </div>
                </td>

            </tr>
        `;

    }).join("");
}


// ==========================================
// Search and Category Filter
// ==========================================

function searchProducts() {

    currentPage = 0;
    loadProducts();

}


function resetSearch() {

    document.getElementById("searchKeyword").value = "";
    document.getElementById("categoryFilter").value = "";

    currentPage = 0;
    loadProducts();

}


// ==========================================
// Sorting
// ==========================================

function changeSorting() {

    const sortingSelect = document.getElementById("sortBy");

    if (!sortingSelect) return;

    sortBy = sortingSelect.value;
    currentPage = 0;

    loadProducts();

}


function changeSortDirection() {

    const directionSelect = document.getElementById("sortDirection");

    if (!directionSelect) return;

    sortDirection = directionSelect.value;
    currentPage = 0;

    loadProducts();

}


// ==========================================
// Pagination
// ==========================================

function updatePagination(result) {

    const info = document.getElementById("paginationInfo");
    const pageInfo = document.getElementById("pageInfo");
    const previousButton = document.getElementById("previousPage");
    const nextButton = document.getElementById("nextPage");

    if (!info || !pageInfo || !previousButton || !nextButton) {
        return;
    }

    const totalElements = result.totalElements || 0;
    const responsePage = result.currentPage || 0;
    const responseSize = result.pageSize || pageSize;

    const start = totalElements === 0
        ? 0
        : responsePage * responseSize + 1;

    const end = Math.min(
        (responsePage + 1) * responseSize,
        totalElements
    );

    info.textContent =
        `Showing ${start}–${end} of ${totalElements} products`;

    pageInfo.textContent =
        `Page ${totalElements === 0 ? 0 : responsePage + 1} of ${result.totalPages}`;

    previousButton.disabled = responsePage === 0;

    nextButton.disabled =
        totalElements === 0 || responsePage >= result.totalPages - 1;

}


function previousPage() {

    if (currentPage > 0) {
        currentPage--;
        loadProducts();
    }

}


function nextPage() {

    if (currentPage + 1 < totalPages) {
        currentPage++;
        loadProducts();
    }

}


function changePageSize() {

    const select = document.getElementById("pageSize");

    if (!select) return;

    pageSize = Number(select.value);
    currentPage = 0;

    loadProducts();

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


// ==========================================
// Read API Error Response Safely
// ==========================================

async function readResponse(response) {

    const text = await response.text();

    if (!text) return {};

    try {
        return JSON.parse(text);
    } catch {
        return { message: text };
    }

}


// ==========================================
// Open Add Product Modal
// ==========================================

function openAddProductModal() {

    document.getElementById("productModalTitle").textContent =
        "Add Product";

    document.getElementById("productForm").reset();

    document.getElementById("productId").value = "";
    document.getElementById("productActive").value = "true";

    document.getElementById("productImage").value = "";

    const imageInput = document.getElementById("productImageFile");
    const preview = document.getElementById("productImagePreview");
    const status = document.getElementById("imageUploadStatus");

    imageInput.value = "";
    preview.src = "";
    preview.classList.add("d-none");

    status.textContent = "";
}

// ==========================================
// Upload Product Image
// ==========================================

async function uploadProductImage(file) {

    const formData = new FormData();

    formData.append("file", file);

    const response = await adminFetch(
        "/api/products/upload-image",
        {
            method: "POST",
            body: formData
        }
    );

    if (!response.ok) {
        const errorData = await readResponse(response);

        throw new Error(
            errorData.message || "Unable to upload product image."
        );
    }

    const result = await response.json();

    return result.imageUrl;
}
// ==========================================
// Add / Update Product
// ==========================================

async function saveProduct() {

    const productId = document.getElementById("productId").value;

    const imageInput = document.getElementById("productImageFile");
    const imageFile = imageInput.files[0];

    const status = document.getElementById("imageUploadStatus");

    const product = {

        name: document.getElementById("productName").value.trim(),

        sku: document.getElementById("productSku").value.trim(),

        price: Number(
            document.getElementById("productPrice").value
        ),

        stockQuantity: Number(
            document.getElementById("productStock").value
        ),

        categoryId: document.getElementById("productCategoryId").value
            ? Number(document.getElementById("productCategoryId").value)
            : null,

        imageUrl: document.getElementById("productImage").value.trim(),

        description: document.getElementById("productDescription").value.trim(),

        active: document.getElementById("productActive").value === "true"
    };

    if (!product.name || !product.sku ||
        !product.price || !Number.isFinite(product.price) ||
        product.price <= 0 ||
        !Number.isSafeInteger(product.stockQuantity) ||
        product.stockQuantity < 0) {

        alert("Please enter valid product details.");
        return;
    }

    try {

        placeProductSaveLoading(true);

        // Upload a newly selected image first
        if (imageFile) {

            status.textContent = "Uploading product image...";
            status.className = "small mt-2 text-primary";

            product.imageUrl = await uploadProductImage(imageFile);

            document.getElementById("productImage").value =
                product.imageUrl;
        }

        // Existing JSON Add / Update API
        const url = productId
            ? `/api/products/${productId}`
            : "/api/products";

        const method = productId ? "PUT" : "POST";

        const response = await adminFetch(url, {

            method: method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(product)

        });

        if (!response.ok) {

            const errorData = await readResponse(response);

            throw new Error(
                errorData.message || "Unable to save product."
            );
        }

        alert(
            productId
                ? "Product updated successfully!"
                : "Product added successfully!"
        );

        const modalElement = document.getElementById("productModal");
        const modal = bootstrap.Modal.getOrCreateInstance(modalElement);

        modal.hide();

        currentPage = 0;

        await loadProducts();

    } catch (error) {

        console.error("Save Product Error:", error);

        alert(error.message);

    } finally {

        placeProductSaveLoading(false);

    }
}

function placeProductSaveLoading(isLoading) {

    const saveButton = document.querySelector(
        '#productModal .modal-footer button.btn-primary'
    );

    if (!saveButton) return;

    saveButton.disabled = isLoading;

    saveButton.textContent = isLoading
        ? "Please wait..."
        : "Save Product";
}

// ==========================================
// Edit Product
// ==========================================

async function editProduct(id) {

    try {

        const response = await adminFetch(`/api/products/${id}`);

        if (!response.ok) {
            throw new Error("Unable to fetch product details.");
        }

        const product = await response.json();

        document.getElementById("productModalTitle").textContent =
            "Edit Product";

        document.getElementById("productId").value = product.id;

        document.getElementById("productName").value =
            product.name || "";

        document.getElementById("productSku").value =
            product.sku || "";

        document.getElementById("productPrice").value =
            product.price ?? "";

        document.getElementById("productStock").value =
            product.stockQuantity ?? 0;

        document.getElementById("productCategoryId").value =
            product.categoryId ?? "";

			// Keep the existing uploaded image URL
			document.getElementById("productImage").value =
			    product.imageUrl || "";

			// Clear any previously selected file
			document.getElementById("productImageFile").value = "";

			const preview = document.getElementById("productImagePreview");
			const status = document.getElementById("imageUploadStatus");

			// Display the existing product image
			if (product.imageUrl) {
			    preview.src = product.imageUrl;
			    preview.classList.remove("d-none");
			} else {
			    preview.src = "";
			    preview.classList.add("d-none");
			}

			status.textContent = product.imageUrl
			    ? "Current product image. Select another image to replace it."
			    : "";

        document.getElementById("productDescription").value =
            product.description || "";

        document.getElementById("productActive").value =
            String(product.active);

        const modalElement = document.getElementById("productModal");
        const modal = bootstrap.Modal.getOrCreateInstance(modalElement);

        modal.show();

    } catch (error) {

        console.error("Edit Product Error:", error);
        alert(error.message);

    }

}


// ==========================================
// Delete Product
// ==========================================

async function deleteProduct(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {

        const response = await adminFetch(`/api/products/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {

            const errorData = await readResponse(response);

            throw new Error(
                errorData.message || "Unable to delete product."
            );
        }

        alert("Product deleted successfully!");

        await loadProducts();

    } catch (error) {

        console.error("Delete Product Error:", error);
        alert(error.message);

    }

}


// ==========================================
// Load Categories
// ==========================================

async function loadCategories() {

    const categorySelect =
        document.getElementById("productCategoryId");

    const categoryFilter =
        document.getElementById("categoryFilter");

    if (!categorySelect || !categoryFilter) return;

    try {

        const response = await adminFetch("/api/categories");

        if (!response.ok) {
            throw new Error("Unable to load categories.");
        }

        const categories = await response.json();

        categorySelect.innerHTML =
            '<option value="">Select Category</option>';

        categoryFilter.innerHTML =
            '<option value="">All Categories</option>';

        categories
            .filter(category => category.active)
            .forEach(category => {

                const formOption = document.createElement("option");

                formOption.value = category.id;
                formOption.textContent = category.name;

                categorySelect.appendChild(formOption);

                const filterOption = document.createElement("option");

                filterOption.value = category.id;
                filterOption.textContent = category.name;

                categoryFilter.appendChild(filterOption);

            });

    } catch (error) {

        console.error("Category Loading Error:", error);

    }

}


// ==========================================
// Update Stock
// ==========================================

async function updateStock(id, currentStock) {

    const newStock = prompt(
        "Enter new stock quantity:",
        currentStock
    );

    if (newStock === null) return;

    if (newStock.trim() === "") {
        alert("Stock quantity is required.");
        return;
    }

    const quantity = Number(newStock);

    if (!Number.isSafeInteger(quantity) || quantity < 0) {
        alert("Please enter a valid non-negative whole number.");
        return;
    }

    try {

        const getResponse = await adminFetch(`/api/products/${id}`);

        if (!getResponse.ok) {
            throw new Error("Unable to fetch product details.");
        }

        const product = await getResponse.json();

        product.stockQuantity = quantity;

        const response = await adminFetch(`/api/products/${id}`, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                name: product.name,
                description: product.description,
                sku: product.sku,
                price: product.price,
                stockQuantity: product.stockQuantity,
                imageUrl: product.imageUrl,
                active: product.active,
                categoryId: product.categoryId

            })

        });

        if (!response.ok) {

            const errorData = await readResponse(response);

            throw new Error(
                errorData.message || "Unable to update stock."
            );
        }

        alert("Stock updated successfully!");

        await loadProducts();

    } catch (error) {

        console.error("Stock Update Error:", error);
        alert(error.message);

    }

}
