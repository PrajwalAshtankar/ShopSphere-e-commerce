
package com.prajwal.shopsphere.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class CustomerDetailsResponse {

    private CustomerResponse customer;
    private long totalOrders;
    private BigDecimal totalSpending;
    private int totalItemsPurchased;

    private CustomerDetailsResponse() {
    }

    public CustomerDetailsResponse(
            CustomerResponse customer,
            long totalOrders,
            BigDecimal totalSpending,
            int totalItemsPurchased) {

        this.customer = customer;
        this.totalOrders = totalOrders;
        this.totalSpending = totalSpending;
        this.totalItemsPurchased = totalItemsPurchased;
    }

    public CustomerResponse getCustomer() {
        return customer;
    }

    public long getTotalOrders() {
        return totalOrders;
    }

    public BigDecimal getTotalSpending() {
        return totalSpending;
    }

    public int getTotalItemsPurchased() {
        return totalItemsPurchased;
    }
}
