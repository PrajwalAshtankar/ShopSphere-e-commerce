
package com.prajwal.shopsphere.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.prajwal.shopsphere.dto.CartItemResponse;
import com.prajwal.shopsphere.dto.CartResponse;
import com.prajwal.shopsphere.entity.Cart;
import com.prajwal.shopsphere.entity.CartItem;
import com.prajwal.shopsphere.entity.Product;
import com.prajwal.shopsphere.entity.User;
import com.prajwal.shopsphere.repository.CartItemRepository;
import com.prajwal.shopsphere.repository.CartRepository;
import com.prajwal.shopsphere.repository.ProductRepository;
import com.prajwal.shopsphere.repository.UserRepository;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartService(
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            UserRepository userRepository) {

        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    // ==========================================
    // Get or Create Customer Cart
    // ==========================================

    private Cart getOrCreateCart(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        return cartRepository.findByUser_Id(user.getId())
                .orElseGet(() -> {
                    Cart cart = new Cart();
                    cart.setUser(user);
                    return cartRepository.save(cart);
                });
    }

    // ==========================================
    // Add Product to Cart
    // ==========================================

    @Transactional
    public CartResponse addToCart(
            String email, Long productId, Integer quantity) {

        if (quantity == null || quantity <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity must be greater than zero");
        }

        Cart cart = getOrCreateCart(email);

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Product not found"));

        if (!Boolean.TRUE.equals(product.getActive())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "This product is unavailable");
        }

        if (product.getStockQuantity() == null
                || quantity > product.getStockQuantity()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Requested quantity exceeds available stock");
        }

        CartItem cartItem = cartItemRepository
                .findByCart_IdAndProduct_Id(cart.getId(), productId)
                .orElse(null);

        if (cartItem != null) {

            int newQuantity = cartItem.getQuantity() + quantity;

            if (newQuantity > product.getStockQuantity()) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Only " + product.getStockQuantity()
                                + " units are available");
            }

            cartItem.setQuantity(newQuantity);

        } else {

            CartItem newItem = new CartItem();
            newItem.setProduct(product);
            newItem.setQuantity(quantity);

            cart.addItem(newItem);
        }

        cartRepository.save(cart);

        return buildCartResponse(cart);
    }

    // ==========================================
    // Get Customer Cart
    // ==========================================

    @Transactional
    public CartResponse getCart(String email) {
        Cart cart = getOrCreateCart(email);
        return buildCartResponse(cart);
    }

    // ==========================================
    // Update Cart Item Quantity
    // ==========================================

    @Transactional
    public CartResponse updateQuantity(
            String email, Long productId, Integer quantity) {

        if (quantity == null || quantity <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity must be greater than zero");
        }

        Cart cart = getOrCreateCart(email);

        CartItem cartItem = cartItemRepository
                .findByCart_IdAndProduct_Id(cart.getId(), productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found in cart"));

        Product product = cartItem.getProduct();

        if (!Boolean.TRUE.equals(product.getActive())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "This product is unavailable");
        }

        if (quantity > product.getStockQuantity()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only " + product.getStockQuantity()
                            + " units are available");
        }

        cartItem.setQuantity(quantity);

        cartItemRepository.save(cartItem);

        return buildCartResponse(cart);
    }

    // ==========================================
    // Remove Product from Cart
    // ==========================================

    @Transactional
    public CartResponse removeFromCart(
            String email, Long productId) {

        Cart cart = getOrCreateCart(email);

        CartItem cartItem = cartItemRepository
                .findByCart_IdAndProduct_Id(cart.getId(), productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found in cart"));

        cart.removeItem(cartItem);

        cartRepository.save(cart);

        return buildCartResponse(cart);
    }

    // ==========================================
    // Clear Entire Cart
    // ==========================================

    @Transactional
    public void clearCart(String email) {

        Cart cart = getOrCreateCart(email);

        cartItemRepository.deleteAllByCart_Id(cart.getId());

        cart.getItems().clear();
    }

    // ==========================================
    // Build Cart Response DTO
    // ==========================================

    private CartResponse buildCartResponse(Cart cart) {

        List<CartItemResponse> items = cart.getItems()
                .stream()
                .map(item -> {

                    Product product = item.getProduct();

                    BigDecimal lineTotal = product.getPrice()
                            .multiply(BigDecimal.valueOf(item.getQuantity()));

                    return new CartItemResponse(
                            item.getId(),
                            product.getId(),
                            product.getName(),
                            product.getSku(),
                            product.getImageUrl(),
                            product.getPrice(),
                            item.getQuantity(),
                            product.getStockQuantity(),
                            lineTotal
                    );

                })
                .toList();

        int totalItems = items.stream()
                .mapToInt(CartItemResponse::getQuantity)
                .sum();

        BigDecimal subtotal = items.stream()
                .map(CartItemResponse::getLineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new CartResponse(
                cart.getId(),
                items,
                totalItems,
                subtotal
        );
    }
}
