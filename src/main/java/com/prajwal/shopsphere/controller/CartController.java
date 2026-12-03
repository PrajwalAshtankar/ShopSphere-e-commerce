
package com.prajwal.shopsphere.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.prajwal.shopsphere.dto.AddToCartRequest;
import com.prajwal.shopsphere.dto.CartResponse;
import com.prajwal.shopsphere.service.CartService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    // ==========================================
    // Get Customer Cart
    // ==========================================

    @GetMapping
    public ResponseEntity<CartResponse> getCart(
            Authentication authentication) {

        String email = authentication.getName();

        CartResponse cart = cartService.getCart(email);

        return ResponseEntity.ok(cart);
    }

    // ==========================================
    // Add Product to Cart
    // ==========================================

    @PostMapping("/items")
    public ResponseEntity<CartResponse> addToCart(
            @Valid @RequestBody AddToCartRequest request,
            Authentication authentication) {

        String email = authentication.getName();

        CartResponse cart = cartService.addToCart(
                email,
                request.getProductId(),
                request.getQuantity()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(cart);
    }

    // ==========================================
    // Update Product Quantity
    // ==========================================

    @PutMapping("/items/{productId}")
    public ResponseEntity<CartResponse> updateQuantity(
            @PathVariable Long productId,
            @Valid @RequestBody AddToCartRequest request,
            Authentication authentication) {

        if (!productId.equals(request.getProductId())) {
            return ResponseEntity.badRequest().build();
        }

        String email = authentication.getName();

        CartResponse cart = cartService.updateQuantity(
                email,
                productId,
                request.getQuantity()
        );

        return ResponseEntity.ok(cart);
    }

    // ==========================================
    // Remove Product from Cart
    // ==========================================

    @DeleteMapping("/items/{productId}")
    public ResponseEntity<CartResponse> removeFromCart(
            @PathVariable Long productId,
            Authentication authentication) {

        String email = authentication.getName();

        CartResponse cart = cartService.removeFromCart(
                email,
                productId
        );

        return ResponseEntity.ok(cart);
    }

    // ==========================================
    // Clear Entire Cart
    // ==========================================

    @DeleteMapping
    public ResponseEntity<Void> clearCart(
            Authentication authentication) {

        String email = authentication.getName();

        cartService.clearCart(email);

        return ResponseEntity.noContent().build();
    }
}
