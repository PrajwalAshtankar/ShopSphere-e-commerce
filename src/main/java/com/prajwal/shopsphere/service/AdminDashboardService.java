package com.prajwal.shopsphere.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.prajwal.shopsphere.dto.AdminDashboardResponse;
import com.prajwal.shopsphere.repository.CategoryRepository;
import com.prajwal.shopsphere.repository.ProductRepository;

@Service
@Transactional(readOnly = true)
public class AdminDashboardService {

	private final ProductRepository productRepository;
	private final CategoryRepository categoryRepository;

	public AdminDashboardService(ProductRepository productRepository, CategoryRepository categoryRepository) {

		this.productRepository = productRepository;
		this.categoryRepository = categoryRepository;
	}

	public AdminDashboardResponse getDashboardStatistics() {

		long totalProducts = productRepository.count();

		long totalCategories = categoryRepository.count();

		Long totalStockValue = productRepository.getTotalStock();
		long totalStock = totalStockValue != null ? totalStockValue : 0L;

		long lowStockProducts = productRepository.countByStockQuantityGreaterThanAndStockQuantityLessThanEqual(0, 5);

		long outOfStockProducts = productRepository.countByStockQuantity(0);

		long activeProducts = productRepository.countByActiveTrue();

		long inactiveProducts = productRepository.countByActiveFalse();

		return new AdminDashboardResponse(totalProducts, totalCategories, totalStock, lowStockProducts,
				outOfStockProducts, activeProducts, inactiveProducts);
	}
}
