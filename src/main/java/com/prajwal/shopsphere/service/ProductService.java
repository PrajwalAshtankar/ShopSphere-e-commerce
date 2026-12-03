package com.prajwal.shopsphere.service;

import java.util.List;
import java.math.BigDecimal;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.prajwal.shopsphere.dto.ProductPageResponse;
import com.prajwal.shopsphere.dto.ProductRequest;
import com.prajwal.shopsphere.dto.ProductResponse;
import com.prajwal.shopsphere.entity.Category;
import com.prajwal.shopsphere.entity.Product;
import com.prajwal.shopsphere.exception.DuplicateResourceException;
import com.prajwal.shopsphere.exception.ResourceNotFoundException;
import com.prajwal.shopsphere.repository.CategoryRepository;
import com.prajwal.shopsphere.repository.ProductRepository;

@Service
@Transactional
public class ProductService {

	private final ProductRepository productRepository;
	private final CategoryRepository categoryRepository;

	public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository) {

		this.productRepository = productRepository;
		this.categoryRepository = categoryRepository;
	}

	// Add Product
	public ProductResponse addProduct(ProductRequest request) {

		Product product = new Product();

		product.setName(request.getName());
		product.setDescription(request.getDescription());
		product.setSku(request.getSku());
		product.setPrice(request.getPrice());
		product.setStockQuantity(request.getStockQuantity());
		product.setImageUrl(request.getImageUrl());

		product.setActive(request.getActive() != null ? request.getActive() : true);

		if (request.getCategoryId() != null) {
			Category category = categoryRepository.findById(request.getCategoryId())
					.orElseThrow(() -> new RuntimeException("Category not found with ID: " + request.getCategoryId()));

			product.setCategory(category);
		}

		Product savedProduct = productRepository.save(product);

		return convertToResponse(savedProduct);
	}

	// Get All Products
	@Transactional(readOnly = true)
	public List<ProductResponse> getAllProducts() {

		return productRepository.findAll().stream().map(this::convertToResponse).toList();
	}

	// Get Product By ID
	@Transactional(readOnly = true)
	public ProductResponse getProductById(Long id) {

		Product product = productRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + id));

		return convertToResponse(product);
	}

	// Update Product
	public ProductResponse updateProduct(Long id, ProductRequest request) {

		Product existingProduct = productRepository.findById(id)
				.orElseThrow(() -> new RuntimeException("Product not found with ID: " + id));

		existingProduct.setName(request.getName());
		existingProduct.setDescription(request.getDescription());
		existingProduct.setSku(request.getSku());
		existingProduct.setPrice(request.getPrice());
		existingProduct.setStockQuantity(request.getStockQuantity());
		existingProduct.setImageUrl(request.getImageUrl());

		if (request.getActive() != null) {
			existingProduct.setActive(request.getActive());
		}

		if (request.getCategoryId() != null) {

			Category category = categoryRepository.findById(request.getCategoryId()).orElseThrow(
					() -> new ResourceNotFoundException("Category not found with ID: " + request.getCategoryId()));

			existingProduct.setCategory(category);

		} else {
			existingProduct.setCategory(null);
		}

		Product updatedProduct = productRepository.save(existingProduct);

		return convertToResponse(updatedProduct);
	}

	// Delete Product
	@Transactional
	public void deleteCategory(Long id) {

		Category category = categoryRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));

		// Check whether products are using this category
		boolean categoryInUse = productRepository.existsByCategory_Id(id);

		if (categoryInUse) {
			throw new DuplicateResourceException("Cannot delete this category because products are assigned to it. "
					+ "Reassign those products to another category first.");
		}

		categoryRepository.delete(category);
	}

	// Convert Entity to Response DTO
	private ProductResponse convertToResponse(Product product) {

		ProductResponse response = new ProductResponse();

		response.setId(product.getId());
		response.setName(product.getName());
		response.setDescription(product.getDescription());
		response.setSku(product.getSku());
		response.setPrice(product.getPrice());
		response.setStockQuantity(product.getStockQuantity());
		response.setImageUrl(product.getImageUrl());
		response.setActive(product.getActive());
		response.setCreatedAt(product.getCreatedAt());
		response.setUpdatedAt(product.getUpdatedAt());

		if (product.getCategory() != null) {
			response.setCategoryId(product.getCategory().getId());
			response.setCategoryName(product.getCategory().getName());
		}

		return response;
	}

	@Transactional(readOnly = true)
	public ProductPageResponse searchProducts(String keyword, Long categoryId, BigDecimal minPrice, BigDecimal maxPrice,
			int page, int size, String sortBy, String direction) {

		// Validate pagination
		if (page < 0) {
			throw new IllegalArgumentException("Page number cannot be negative");
		}

		if (size < 1 || size > 100) {
			throw new IllegalArgumentException("Page size must be between 1 and 100");
		}

		// Validate price range
		if (minPrice != null && maxPrice != null && minPrice.compareTo(maxPrice) > 0) {
			throw new IllegalArgumentException("Minimum price cannot exceed maximum price");
		}

		// Allow sorting only by these fields
		List<String> allowedSortFields = List.of("name", "price", "createdAt", "stockQuantity");

		if (!allowedSortFields.contains(sortBy)) {
			throw new IllegalArgumentException("Invalid sort field: " + sortBy);
		}

		// Determine sorting direction
		Sort.Direction sortDirection = "desc".equalsIgnoreCase(direction) ? Sort.Direction.DESC : Sort.Direction.ASC;

		Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, sortBy));

		// Fetch filtered products
		Page<Product> products = productRepository.searchProducts(keyword, categoryId, minPrice, maxPrice, pageable);

		// Convert Product entities to ProductResponse DTOs
		return new ProductPageResponse(products.map(this::convertToResponse).getContent(), products.getNumber(),
				products.getSize(), products.getTotalElements(), products.getTotalPages(), products.isFirst(),
				products.isLast());
	}
	// Delete Product
	@Transactional
	public void deleteProduct(Long id) {

	    Product product = productRepository.findById(id)
	            .orElseThrow(() ->
	                    new ResourceNotFoundException(
	                            "Product not found with ID: " + id
	                    )
	            );

	    productRepository.delete(product);
	}

}