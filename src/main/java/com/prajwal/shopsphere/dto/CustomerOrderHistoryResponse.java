
package com.prajwal.shopsphere.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.prajwal.shopsphere.entity.OrderStatus;
import com.prajwal.shopsphere.entity.PaymentMethod;
import com.prajwal.shopsphere.entity.PaymentStatus;

public class CustomerOrderHistoryResponse {

    private Long orderId;
    private String orderNumber;
    private OrderStatus status;
    private PaymentMethod paymentMethod;
    private PaymentStatus paymentStatus;
    private BigDecimal totalAmount;
    private LocalDateTime createdAt;
    private int totalItems;

    public CustomerOrderHistoryResponse() {
    }

    public CustomerOrderHistoryResponse(
            Long orderId,
            String orderNumber,
            OrderStatus status,
            PaymentMethod paymentMethod,
            PaymentStatus paymentStatus,
            BigDecimal totalAmount,
            LocalDateTime createdAt,
            int totalItems) {

        this.orderId = orderId;
        this.orderNumber = orderNumber;
        this.status = status;
        this.paymentMethod = paymentMethod;
        this.paymentStatus = paymentStatus;
        this.totalAmount = totalAmount;
        this.createdAt = createdAt;
        this.totalItems = totalItems;
    }

    public Long getOrderId() {
        return orderId;
    }

    public String getOrderNumber() {
        return orderNumber;
    }

    public OrderStatus getStatus() {
        return status;
    }

    public PaymentMethod getPaymentMethod() {
        return paymentMethod;
    }

    public PaymentStatus getPaymentStatus() {
        return paymentStatus;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public int getTotalItems() {
        return totalItems;
    }
}
