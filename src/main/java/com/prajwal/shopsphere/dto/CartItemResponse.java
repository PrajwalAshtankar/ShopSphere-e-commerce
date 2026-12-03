
package com.prajwal.shopsphere.dto;

import java.math.BigDecimal;

public class CartItemResponse {

    private Long cartItemId;
    private Long productId;
    private String productName;
    private String sku;
    private String imageUrl;
    private BigDecimal price;
    private Integer quantity;
    private Integer availableStock;
    private BigDecimal lineTotal;

    public CartItemResponse() {
    }

    public CartItemResponse(
            Long cartItemId,
            Long productId,
            String productName,
            String sku,
            String imageUrl,
            BigDecimal price,
            Integer quantity,
            Integer availableStock,
            BigDecimal lineTotal) {

        this.cartItemId = cartItemId;
        this.productId = productId;
        this.productName = productName;
        this.sku = sku;
        this.imageUrl = imageUrl;
        this.price = price;
        this.quantity = quantity;
        this.availableStock = availableStock;
        this.lineTotal = lineTotal;
    }

    public Long getCartItemId() {
        return cartItemId;
    }

    public Long getProductId() {
        return productId;
    }

    public String getProductName() {
        return productName;
    }

    public String getSku() {
        return sku;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public Integer getAvailableStock() {
        return availableStock;
    }

    public BigDecimal getLineTotal() {
        return lineTotal;
    }
}
