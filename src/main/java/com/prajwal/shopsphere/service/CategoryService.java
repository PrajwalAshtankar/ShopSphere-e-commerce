package com.prajwal.shopsphere.service;

import java.util.List;


import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.prajwal.shopsphere.dto.CategoryRequest;
import com.prajwal.shopsphere.dto.CategoryResponse;
import com.prajwal.shopsphere.entity.Category;
import com.prajwal.shopsphere.exception.DuplicateResourceException;
import com.prajwal.shopsphere.exception.ResourceNotFoundException;
import com.prajwal.shopsphere.repository.CategoryRepository;
import com.prajwal.shopsphere.repository.ProductRepository;

@Service
@Transactional
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    // Constructor injection
    public CategoryService(
            CategoryRepository categoryRepository,
            ProductRepository productRepository) {

        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    // Add Category
    public CategoryResponse addCategory(CategoryRequest request) {

        if (categoryRepository.existsByName(request.getName())) {
            throw new DuplicateResourceException(
                    "Category already exists: " + request.getName()
            );
        }

        Category category = new Category();

        category.setName(request.getName());
        category.setDescription(request.getDescription());
        category.setActive(
                request.getActive() != null ? request.getActive() : true
        );

        Category savedCategory = categoryRepository.save(category);

        return convertToResponse(savedCategory);
    }

    // Get All Categories
    @Transactional(readOnly = true)
    public List<CategoryResponse> getAllCategories() {

        return categoryRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get Category By ID
    @Transactional(readOnly = true)
    public CategoryResponse getCategoryById(Long id) {

        Category category = categoryRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Category not found with ID: " + id
                        )
                );

        return convertToResponse(category);
    }

    // Update Category
    public CategoryResponse updateCategory(
            Long id,
            CategoryRequest request) {

        Category existingCategory = categoryRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Category not found with ID: " + id
                        )
                );

        boolean nameExists =
                categoryRepository.existsByName(request.getName());

        if (nameExists &&
                !existingCategory.getName()
                        .equalsIgnoreCase(request.getName())) {

            throw new DuplicateResourceException(
                    "Category already exists: " + request.getName()
            );
        }

        existingCategory.setName(request.getName());
        existingCategory.setDescription(request.getDescription());

        if (request.getActive() != null) {
            existingCategory.setActive(request.getActive());
        }

        Category updatedCategory =
                categoryRepository.save(existingCategory);

        return convertToResponse(updatedCategory);
    }

    // Delete Category
    public void deleteCategory(Long id) {

        Category category = categoryRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Category not found with ID: " + id
                        )
                );

        // Check whether products are assigned to this category
        boolean categoryInUse =
                productRepository.existsByCategory_Id(id);

        if (categoryInUse) {
            throw new DuplicateResourceException(
                    "Cannot delete this category because products " +
                    "are assigned to it. Reassign those products " +
                    "to another category first."
            );
        }

        categoryRepository.delete(category);
    }

    // Convert Entity to Response DTO
    private CategoryResponse convertToResponse(Category category) {

        CategoryResponse response = new CategoryResponse();

        response.setId(category.getId());
        response.setName(category.getName());
        response.setDescription(category.getDescription());
        response.setActive(category.getActive());
        response.setCreatedAt(category.getCreatedAt());
        response.setUpdatedAt(category.getUpdatedAt());

        return response;
    }
}