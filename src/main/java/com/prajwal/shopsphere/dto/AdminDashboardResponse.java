package com.prajwal.shopsphere.dto;

public class AdminDashboardResponse {
	private long totalProducts;
	private long totalCategories;
	private long totalStock;
	private long lowStockProducts;
	private long outOfStockProducts;
	private long activeProducts;
	private long inactiveProducts;

	public AdminDashboardResponse(long totalProducts, long totalCategories, long totalStock, long lowStockProducts,
			long outOfStockProducts, long activeProducts, long inactiveProducts) {

		this.totalProducts = totalProducts;
		this.totalCategories = totalCategories;
		this.totalStock = totalStock;
		this.lowStockProducts = lowStockProducts;
		this.outOfStockProducts = outOfStockProducts;
		this.activeProducts = activeProducts;
		this.inactiveProducts = inactiveProducts;
	}

	public long getTotalProducts() {
		return totalProducts;
	}

	public long getTotalCategories() {
		return totalCategories;
	}

	public long getTotalStock() {
		return totalStock;
	}

	public long getLowStockProducts() {
		return lowStockProducts;
	}

	public long getOutOfStockProducts() {
		return outOfStockProducts;
	}

	public long getActiveProducts() {
		return activeProducts;
	}

	public long getInactiveProducts() {
		return inactiveProducts;
	}
}
