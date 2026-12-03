
package com.prajwal.shopsphere.service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.prajwal.shopsphere.dto.CheckoutRequest;
import com.prajwal.shopsphere.dto.OrderItemResponse;
import com.prajwal.shopsphere.dto.OrderResponse;
import com.prajwal.shopsphere.entity.Cart;
import com.prajwal.shopsphere.entity.CartItem;
import com.prajwal.shopsphere.entity.Order;
import com.prajwal.shopsphere.entity.OrderItem;
import com.prajwal.shopsphere.entity.OrderStatus;
import com.prajwal.shopsphere.entity.PaymentMethod;
import com.prajwal.shopsphere.entity.PaymentStatus;
import com.prajwal.shopsphere.entity.Product;
import com.prajwal.shopsphere.entity.User;
import com.prajwal.shopsphere.repository.CartRepository;
import com.prajwal.shopsphere.repository.OrderRepository;
import com.prajwal.shopsphere.repository.ProductRepository;
import com.prajwal.shopsphere.repository.UserRepository;

@Service
public class OrderService {

    private static final BigDecimal SHIPPING_FEE =
            new BigDecimal("50.00");

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public OrderService(
            OrderRepository orderRepository,
            CartRepository cartRepository,
            ProductRepository productRepository,
            UserRepository userRepository) {

        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    // ==========================================
    // Place Order
    // ==========================================

    @Transactional
    public OrderResponse placeOrder(
            String email,
            CheckoutRequest request) {

        // 1. Find logged-in customer
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"));

        // 2. Validate payment method
        if (request.getPaymentMethod() != PaymentMethod.COD) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only Cash on Delivery is currently available");
        }

        // 3. Find customer's cart
        Cart cart = cartRepository.findByUser_Id(user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Shopping cart not found"));

        if (cart.getItems() == null || cart.getItems().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Your cart is empty");
        }

        // 4. Sort cart items by product ID.
        // Locking in a consistent order reduces deadlock risk.
        List<CartItem> cartItems = new ArrayList<>(cart.getItems());

        cartItems.sort(
                Comparator.comparing(item -> item.getProduct().getId())
        );

        // 5. Lock and validate all products
        List<Product> lockedProducts = new ArrayList<>();

        for (CartItem cartItem : cartItems) {

            Long productId = cartItem.getProduct().getId();

            Product product = productRepository
                    .findByIdForUpdate(productId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Product not found: " + productId));

            if (!Boolean.TRUE.equals(product.getActive())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        product.getName() + " is no longer available");
            }

            Integer availableStock = product.getStockQuantity();
            Integer requestedQuantity = cartItem.getQuantity();

            if (availableStock == null
                    || requestedQuantity == null
                    || requestedQuantity <= 0
                    || requestedQuantity > availableStock) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Insufficient stock for product: "
                                + product.getName());
            }

            lockedProducts.add(product);
        }

        // 6. Create order
        Order order = new Order();

        order.setOrderNumber(generateOrderNumber());
        order.setUser(user);

        order.setFullName(request.getFullName().trim());
        order.setPhone(request.getPhone().trim());
        order.setAddressLine(request.getAddressLine().trim());
        order.setCity(request.getCity().trim());
        order.setState(request.getState().trim());
        order.setPostalCode(request.getPostalCode().trim());
        order.setCountry(request.getCountry().trim());

        order.setStatus(OrderStatus.PLACED);
        order.setPaymentMethod(PaymentMethod.COD);
        order.setPaymentStatus(PaymentStatus.PENDING);

        // 7. Calculate subtotal and create order items
        BigDecimal subtotal = BigDecimal.ZERO;

        for (int i = 0; i < cartItems.size(); i++) {

            CartItem cartItem = cartItems.get(i);
            Product product = lockedProducts.get(i);

            BigDecimal price = product.getPrice();

            BigDecimal lineTotal = price.multiply(
                    BigDecimal.valueOf(cartItem.getQuantity())
            );

            subtotal = subtotal.add(lineTotal);

            OrderItem orderItem = new OrderItem();

            orderItem.setProduct(product);
            orderItem.setProductName(product.getName());
            orderItem.setSku(product.getSku());
            orderItem.setPrice(price);
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setLineTotal(lineTotal);

            order.addItem(orderItem);

            // 8. Reduce stock
            product.setStockQuantity(
                    product.getStockQuantity() - cartItem.getQuantity()
            );
        }

        // 9. Calculate final amount
        BigDecimal totalAmount = subtotal.add(SHIPPING_FEE);

        order.setSubtotal(subtotal);
        order.setShippingFee(SHIPPING_FEE);
        order.setTotalAmount(totalAmount);

        // 10. Save order and its items
        Order savedOrder = orderRepository.save(order);

        // 11. Clear cart only after successful order creation.
        // Cart uses orphanRemoval = true.
        cart.getItems().clear();

        // Product stock changes, order save and cart clearing
        // participate in the same database transaction.

        return convertToResponse(savedOrder);
    }

    // ==========================================
    // Generate Unique Order Number
    // ==========================================

    private String generateOrderNumber() {

        String orderNumber;

        do {
            orderNumber = "SS-" + UUID.randomUUID()
                    .toString()
                    .replace("-", "")
                    .substring(0, 12)
                    .toUpperCase();

        } while (orderRepository.existsByOrderNumber(orderNumber));

        return orderNumber;
    }

    // ==========================================
    // Convert Order Entity to Response DTO
    // ==========================================

    private OrderResponse convertToResponse(Order order) {

        List<OrderItemResponse> items = order.getItems()
                .stream()
                .map(item -> new OrderItemResponse(
                        item.getProduct().getId(),
                        item.getProductName(),
                        item.getSku(),
                        item.getProduct().getImageUrl(),
                        item.getPrice(),
                        item.getQuantity(),
                        item.getLineTotal()
                ))
                .toList();

        return new OrderResponse(
                order.getId(),
                order.getOrderNumber(),
                order.getFullName(),
                order.getPhone(),
                order.getAddressLine(),
                order.getCity(),
                order.getState(),
                order.getPostalCode(),
                order.getCountry(),
                order.getSubtotal(),
                order.getShippingFee(),
                order.getTotalAmount(),
                order.getStatus(),
                order.getPaymentMethod(),
                order.getPaymentStatus(),
                items,
                order.getCreatedAt()
        );
    }
 // Get logged-in customer's order history
    @Transactional(readOnly = true)
    public List<OrderResponse> getMyOrders(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        return orderRepository
                .findByUser_IdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get one order belonging to the logged-in customer
    @Transactional(readOnly = true)
    public OrderResponse getMyOrderDetails(
            String email, Long orderId) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        Order order = orderRepository
                .findByIdAndUser_Id(orderId, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));

        return convertToResponse(order);
    }

 // ==========================================
 // Admin: Get All Orders
 // ==========================================

 @Transactional(readOnly = true)
 public List<OrderResponse> getAllOrders() {

     return orderRepository.findAll(
             org.springframework.data.domain.Sort
                     .by(org.springframework.data.domain.Sort.Direction.DESC,
                             "createdAt")
     ).stream()
      .map(this::convertToResponse)
      .toList();
 }

 // ==========================================
 // Admin: Update Order Status
 // ==========================================

 @Transactional
 public OrderResponse updateOrderStatus(
         Long orderId,
         OrderStatus newStatus) {

     Order order = orderRepository.findById(orderId)
             .orElseThrow(() -> new ResponseStatusException(
                     HttpStatus.NOT_FOUND,
                     "Order not found"));

     if (newStatus == null) {
         throw new ResponseStatusException(
                 HttpStatus.BAD_REQUEST,
                 "Order status is required");
     }

     if (order.getStatus() == OrderStatus.CANCELLED
             || order.getStatus() == OrderStatus.DELIVERED) {
         throw new ResponseStatusException(
                 HttpStatus.CONFLICT,
                 "This order can no longer be updated");
     }

     if (newStatus == OrderStatus.PLACED
             || newStatus == OrderStatus.CANCELLED) {
         throw new ResponseStatusException(
                 HttpStatus.BAD_REQUEST,
                 "This status cannot be assigned through this endpoint");
     }

     order.setStatus(newStatus);

     return convertToResponse(order);
 }
 @Transactional(readOnly = true)
 public OrderResponse getAdminOrderDetails(Long orderId) {

     Order order = orderRepository.findById(orderId)
             .orElseThrow(() -> new ResponseStatusException(
                     HttpStatus.NOT_FOUND,
                     "Order not found"));

     return convertToResponse(order);
 }
}
