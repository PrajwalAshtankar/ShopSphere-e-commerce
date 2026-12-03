package com.prajwal.shopsphere.dto;

import java.math.BigDecimal;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public class ProductRequest {

	 @NotBlank(message = "Product name is required")
	    @Size(max = 150, message = "Product name cannot exceed 150 characters")
	    private String name;

	    @Size(max = 1000, message = "Description cannot exceed 1000 characters")
	    private String description;

	    @NotBlank(message = "SKU is required")
	    @Size(max = 50, message = "SKU cannot exceed 50 characters")
	    private String sku;

	    @NotNull(message = "Product price is required")
	    @DecimalMin(value = "0.01", message = "Price must be greater than zero")
	    private BigDecimal price;

	    @NotNull(message = "Stock quantity is required")
	    @PositiveOrZero(message = "Stock quantity cannot be negative")
	    private Integer stockQuantity;

	    private String imageUrl;

	    private Boolean active;

	    @Positive(message = "Category ID must be positive")
	    private Long categoryId;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getSku() {
        return sku;
    }

    public void setSku(String sku) {
        this.sku = sku;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public Integer getStockQuantity() {
        return stockQuantity;
    }

    public void setStockQuantity(Integer stockQuantity) {
        this.stockQuantity = stockQuantity;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }

    public Long getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Long categoryId) {
        this.categoryId = categoryId;
    }
}
