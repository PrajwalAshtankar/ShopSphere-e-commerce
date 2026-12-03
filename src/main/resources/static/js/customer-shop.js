
let currentPage = 0;
let pageSize = 12;
let totalPages = 0;

document.addEventListener("DOMContentLoaded", () => {
    loadCategories();
    loadProducts();
});

// Get JWT token
function getCustomerToken() {
    return localStorage.getItem("jwtToken");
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

// Validate image URL
function safeImageUrl(value) {
    try {
        const url = new URL(value, window.location.origin);

        return ["http:", "https:"].includes(url.protocol)
            ? url.href
            : "https://placehold.co/600x400?text=ShopSphere";
    } catch {
        return "https://placehold.co/600x400?text=ShopSphere";
    }
}

// Load Categories
async function loadCategories() {
    try {
        const response = await fetch("/api/categories");

        if (!response.ok) {
            throw new Error("Unable to load categories.");
        }

        const categories = await response.json();
        const select = document.getElementById("categoryFilter");

        categories
            .filter(category => category.active)
            .forEach(category => {
                const option = document.createElement("option");
                option.value = category.id;
                option.textContent = category.name;
                select.appendChild(option);
            });

    } catch (error) {
        console.error("Category Error:", error);
    }
}

// Load Products
async function loadProducts() {
    const container = document.getElementById("productContainer");

    container.innerHTML = `
        <div class="col-12 text-center">
            Loading products...
        </div>
    `;

    try {
        const keyword = document.getElementById("searchKeyword").value.trim();
        const categoryId = document.getElementById("categoryFilter").value;

        const [sortBy, direction] =
            document.getElementById("sortBy").value.split("-");

        const params = new URLSearchParams();

        params.append("page", currentPage);
        params.append("size", pageSize);
        params.append("sortBy", sortBy);
        params.append("direction", direction);

        if (keyword) {
            params.append("keyword", keyword);
        }

        if (categoryId) {
            params.append("categoryId", categoryId);
        }

        const response = await fetch(
            `/api/products/search?${params.toString()}`
        );

        if (!response.ok) {
            throw new Error("Unable to load products.");
        }

        const result = await response.json();

        totalPages = result.totalPages || 0;

        displayProducts(result.products || []);
        updatePagination(result);

    } catch (error) {
        console.error("Product Error:", error);

        container.innerHTML = `
            <div class="col-12 text-center text-danger">
                Failed to load products.
            </div>
        `;

        document.getElementById("productCount").textContent =
            "Unable to load products.";
    }
}

// Display Product Cards
function displayProducts(products) {
    const container = document.getElementById("productContainer");

    document.getElementById("productCount").textContent =
        `${products.length} products on this page`;

    if (products.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center py-5">
                <h5>No products found.</h5>
            </div>
        `;
        return;
    }

    container.innerHTML = products.map(product => {
        const imageUrl = safeImageUrl(product.imageUrl);

        const stock = Number(product.stockQuantity || 0);
        const outOfStock = stock <= 0;

        const stockBadge = outOfStock
            ? '<span class="badge bg-danger">Out of Stock</span>'
            : stock <= 5
                ? '<span class="badge bg-warning text-dark">Low Stock</span>'
                : '<span class="badge bg-success">In Stock</span>';

        return `
            <div class="col-xl-3 col-lg-4 col-md-6">
                <div class="card product-card h-100 shadow-sm">

                    <img src="${escapeHtml(imageUrl)}"
                         class="card-img-top product-image"
                         alt="${escapeHtml(product.name)}"
                         onerror="this.onerror=null;this.src='https://placehold.co/600x400?text=No+Image'">

                    <div class="card-body d-flex flex-column">

                        <h5 class="card-title">
                            ${escapeHtml(product.name)}
                        </h5>

                        <p class="text-muted small">
                            ${escapeHtml(product.categoryName || "Uncategorized")}
                        </p>

                        <h5 class="text-primary">
                            ₹${Number(product.price).toFixed(2)}
                        </h5>

                        <div class="mb-3">
                            ${stockBadge}
                        </div>

                        <a href="/product/${Number(product.id)}"
                           class="btn btn-outline-primary mb-2">
                            View Details
                        </a>

                        <button type="button"
                                class="btn btn-primary mt-auto add-to-cart-btn"
                                data-product-id="${Number(product.id)}"
                                ${outOfStock ? "disabled" : ""}>
                            ${outOfStock ? "Out of Stock" : "Add to Cart"}
                        </button>

                    </div>
                </div>
            </div>
        `;
    }).join("");
}

// Add product to cart
async function addToCart(productId, button) {
    const token = getCustomerToken();

    if (!token) {
        alert("Please login before adding products to your cart.");
        window.location.href = "/login";
        return;
    }

    const originalText = button.textContent;

    button.disabled = true;
    button.textContent = "Adding...";

    try {
        const response = await fetch("/api/cart/items", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                productId: Number(productId),
                quantity: 1
            })
        });

        if (response.status === 401 || response.status === 403) {
            throw new Error("Your session has expired. Please login again.");
        }

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.message || "Unable to add product to cart.");
        }

        await response.json();

        button.textContent = "Added!";

        alert("Product added to your cart successfully!");

        setTimeout(() => {
            button.textContent = originalText;
            button.disabled = false;
        }, 1200);

    } catch (error) {
        console.error("Add to Cart Error:", error);

        alert(error.message);

        button.textContent = originalText;
        button.disabled = false;

        if (error.message.includes("session has expired")) {
            localStorage.removeItem("jwtToken");
            window.location.href = "/login";
        }
    }
}

// Handle Add to Cart button clicks
document.getElementById("productContainer").addEventListener("click", event => {
    const button = event.target.closest(".add-to-cart-btn");

    if (!button) {
        return;
    }

    const productId = button.dataset.productId;

    addToCart(productId, button);
});

// Search and Filter
function searchProducts() {
    currentPage = 0;
    loadProducts();
}

// Pagination
function updatePagination(result) {
    document.getElementById("pageInfo").textContent =
        `Page ${result.totalPages === 0 ? 0 : result.currentPage + 1} of ${result.totalPages}`;

    document.getElementById("previousPage").disabled = result.first;

    document.getElementById("nextPage").disabled =
        result.last || result.totalElements === 0;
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
