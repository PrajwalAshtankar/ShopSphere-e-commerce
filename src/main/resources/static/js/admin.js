
let inventoryChartInstance = null;
let productStatusChartInstance = null;

document.addEventListener("DOMContentLoaded", () => {
    loadDashboardStatistics();
});


// Load Dashboard Statistics
async function loadDashboardStatistics() {

    try {

        // Get JWT token from localStorage
        const token = localStorage.getItem("jwtToken");

        if (!token) {
            alert("Please login as ADMIN to access the dashboard.");
            window.location.href = "/login";
            return;
        }

        // Send JWT token with API request
        const response = await fetch(
            "/api/admin/dashboard/statistics",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        // Handle authentication errors
        if (response.status === 401) {
            localStorage.removeItem("jwtToken");
            alert("Your session has expired. Please login again.");
            window.location.href = "/login";
            return;
        }

        if (response.status === 403) {
            alert("Access denied! Only ADMIN can access dashboard statistics.");
            window.location.href = "/";
            return;
        }

        if (!response.ok) {
            throw new Error(
                "Dashboard API failed: " + response.status
            );
        }

        const data = await response.json();

        console.log("Dashboard Data:", data);

        // Update statistics cards
        const dashboardFields = {

            totalProducts: data.totalProducts,
            totalCategories: data.totalCategories,
            totalStock: data.totalStock,
            lowStockProducts: data.lowStockProducts,
            outOfStockProducts: data.outOfStockProducts,
            activeProducts: data.activeProducts,
            inactiveProducts: data.inactiveProducts

        };

        Object.entries(dashboardFields).forEach(([id, value]) => {

            const element = document.getElementById(id);

            if (element) {
                element.textContent = value ?? 0;
            } else {
                console.error("Missing HTML element:", id);
            }

        });

        // Check Chart.js
        if (typeof Chart === "undefined") {
            throw new Error("Chart.js library is not loaded.");
        }

        // Initialize charts
        createInventoryChart(data);
        createProductStatusChart(data);

    } catch (error) {

        console.error("Dashboard Error:", error);

        alert("Unable to load dashboard statistics. Check console for details.");

    }

}


// Inventory Doughnut Chart
function createInventoryChart(data) {

    const canvas = document.getElementById("inventoryChart");

    if (!canvas) {
        console.error("inventoryChart canvas not found");
        return;
    }

    const lowStock = data.lowStockProducts || 0;
    const outOfStock = data.outOfStockProducts || 0;

    // Remaining products with stock above 5
    const healthyStock = Math.max(
        0,
        data.totalProducts - lowStock - outOfStock
    );

    const chartData = [
        healthyStock,
        lowStock,
        outOfStock
    ];

    if (inventoryChartInstance) {

        inventoryChartInstance.data.datasets[0].data = chartData;
        inventoryChartInstance.update();

    } else {

        inventoryChartInstance = new Chart(canvas, {

            type: "doughnut",

            data: {

                labels: [
                    "Healthy Stock",
                    "Low Stock",
                    "Out of Stock"
                ],

                datasets: [{

                    label: "Products",

                    data: chartData,

                    backgroundColor: [
                        "#198754",
                        "#ffc107",
                        "#dc3545"
                    ],

                    borderWidth: 2

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                plugins: {

                    legend: {
                        position: "bottom"
                    }

                }

            }

        });

    }

}


// Product Status Bar Chart
function createProductStatusChart(data) {

    const canvas = document.getElementById("productStatusChart");

    if (!canvas) {
        console.error("productStatusChart canvas not found");
        return;
    }

    const chartData = [
        data.activeProducts || 0,
        data.inactiveProducts || 0
    ];

    if (productStatusChartInstance) {

        productStatusChartInstance.data.datasets[0].data = chartData;
        productStatusChartInstance.update();

    } else {

        productStatusChartInstance = new Chart(canvas, {

            type: "bar",

            data: {

                labels: [
                    "Active Products",
                    "Inactive Products"
                ],

                datasets: [{

                    label: "Number of Products",

                    data: chartData,

                    backgroundColor: [
                        "#0d6efd",
                        "#6c757d"
                    ],

                    borderRadius: 6

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                scales: {

                    y: {

                        beginAtZero: true,

                        ticks: {
                            precision: 0
                        }

                    }

                },

                plugins: {

                    legend: {
                        display: false
                    }

                }

            }

        });

    }

}
