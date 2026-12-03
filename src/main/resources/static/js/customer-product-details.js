
document.addEventListener("DOMContentLoaded", () => {
    loadProductDetails();
});

// ==========================================
// Load Product Details
// ==========================================

async function loadProductDetails() {

    const container = document.getElementById("productDetails");

    // Get product ID from the current URL
    const pathParts = window.location.pathname.split("/");
    const productId = pathParts[pathParts.length - 1];

    if (!/^\d+$/.test(productId)) {
        showError("Invalid product ID.");
        return;
    }

    container.innerHTML = `
        <div class="text-center py-5">
            Loading product details...
        </div>
    `;

    try {

        const response = await fetch(`/api/products/${productId}`);

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error("Product not found.");
            }

            throw new Error("Unable to load product details.");
        }

        const product = await response.json();

        displayProductDetails(product);

    } catch (error) {

        console.error("Product Details Error:", error);
        showError(error.message);

    }
}

// ==========================================
// Display Product Details
// ==========================================

function displayProductDetails(product) {

    const container = document.getElementById("productDetails");

    const imageUrl = product.imageUrl
        ? escapeHtml(product.imageUrl)
        : "https://placehold.co/600x500?text=No+Product+Image";

    const stockStatus =
        product.stockQuantity === 0
            ? '<span class="badge bg-danger">Out of Stock</span>'
            : product.stockQuantity <= 5
                ? '<span class="badge bg-warning text-dark">Low Stock</span>'
                : '<span class="badge bg-success">In Stock</span>';

    container.innerHTML = `

        <div class="row g-5">

            <!-- Product Image -->
            <div class="col-lg-6">

                <div class="product-details-image-container">

                    <img src="${imageUrl}"
                         class="img-fluid product-details-image"
                         alt="${escapeHtml(product.name)}"
                         onerror="this.onerror=null; this.src='https://placehold.co/600x500?text=No+Product+Image'">

                </div>

            </div>

            <!-- Product Information -->
            <div class="col-lg-6">

                <p class="text-muted mb-2">
                    ${escapeHtml(product.categoryName || "Uncategorized")}
                </p>

                <h1 class="fw-bold mb-3">
                    ${escapeHtml(product.name)}
                </h1>

                <p class="text-muted">
                    SKU: ${escapeHtml(product.sku)}
                </p>

                <h2 class="text-primary fw-bold mb-3">
                    ₹${Number(product.price).toFixed(2)}
                </h2>

                <div class="mb-4">
                    ${stockStatus}
                </div>

                <hr>

                <h5>Product Description</h5>

                <p class="text-muted">
                    ${escapeHtml(product.description || "No description available.")}
                </p>

                <div class="mb-4">
                    <strong>Available Quantity:</strong>
                    ${product.stockQuantity}
                </div>

                <!-- Quantity Selector -->
                <div class="mb-4">

                    <label class="form-label fw-bold">
                        Quantity
                    </label>

                    <div class="input-group quantity-control">

                        <button class="btn btn-outline-secondary"
                                type="button"
                                onclick="changeQuantity(-1)">
                            -
                        </button>

                        <input type="number"
                               id="productQuantity"
                               class="form-control text-center"
                               value="1"
                               min="1"
                               max="${product.stockQuantity}"
                               readonly>

                        <button class="btn btn-outline-secondary"
                                type="button"
                                onclick="changeQuantity(1)">
                            +
                        </button>

                    </div>

                </div>

                <!-- Add To Cart -->
                <button class="btn btn-primary btn-lg w-100"
                        onclick="addToCart()"
                        ${product.stockQuantity <= 0 || !product.active ? "disabled" : ""}>

                    ${product.stockQuantity <= 0 || !product.active
                        ? "Currently Unavailable"
                        : "Add to Cart"}

                </button>

                <p class="text-muted small mt-3">
                    Secure shopping experience with ShopSphere.
                </p>

            </div>

        </div>
    `;

    // Save product information for quantity validation
    window.currentProduct = product;
}

// ==========================================
// Quantity Management
// ==========================================

function changeQuantity(change) {

    const quantityInput = document.getElementById("productQuantity");

    if (!quantityInput || !window.currentProduct) return;

    const currentQuantity = Number(quantityInput.value);

    const maxQuantity = Number(window.currentProduct.stockQuantity);

    const newQuantity = currentQuantity + change;

    if (newQuantity < 1 || newQuantity > maxQuantity) {
        return;
    }

    quantityInput.value = newQuantity;
}

// ==========================================
// Add To Cart (Coming in Cart Module)
// ==========================================


async function addToCart() {

    if (!window.currentProduct) {
        alert("Product information is unavailable.");
        return;
    }

    const product = window.currentProduct;

    const quantity = Number(
        document.getElementById("productQuantity").value
    );

    // Validate quantity
    if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > product.stockQuantity
    ) {
        alert("Please select a valid quantity.");
        return;
    }

    // Check product availability
    if (!product.active || product.stockQuantity <= 0) {
        alert("This product is currently unavailable.");
        return;
    }

    // Get JWT token
    const token = localStorage.getItem("jwtToken");

    if (!token) {
        alert("Please login before adding products to your cart.");
        window.location.href = "/login";
        return;
    }

    const button = document.querySelector(
        'button[onclick="addToCart()"]'
    );

    const originalText = button ? button.textContent : "Add to Cart";

    if (button) {
        button.disabled = true;
        button.textContent = "Adding...";
    }

    try {

        const response = await fetch("/api/cart/items", {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },

            body: JSON.stringify({
                productId: product.id,
                quantity: quantity
            })
        });

        if (response.status === 401 || response.status === 403) {
            throw new Error(
                "Your session has expired or you are not authorized. Please login again."
            );
        }

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));

            throw new Error(
                error.message || "Unable to add product to cart."
            );
        }

        const cart = await response.json();

        alert(
            `${product.name} added to your cart successfully!`
        );

        if (button) {
            button.textContent = "Added to Cart";
        }

        console.log("Updated Cart:", cart);

    } catch (error) {

        console.error("Add To Cart Error:", error);

        alert(error.message);

        if (
            error.message.includes("session has expired")
        ) {
            localStorage.removeItem("jwtToken");
            window.location.href = "/login";
            return;
        }

    } finally {

        if (button && button.isConnected) {
            button.disabled = false;
            button.textContent = originalText;
        }
    }
}

// ==========================================
// Error Display
// ==========================================

function showError(message) {

    document.getElementById("productDetails").innerHTML = `

        <div class="text-center py-5">

            <h3 class="text-danger">
                ${escapeHtml(message)}
            </h3>

            <a href="/shop" class="btn btn-primary mt-3">
                Back to Shop
            </a>

        </div>
    `;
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
