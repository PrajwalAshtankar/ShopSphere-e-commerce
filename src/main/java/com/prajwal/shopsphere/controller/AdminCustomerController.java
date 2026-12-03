
package com.prajwal.shopsphere.controller;

import com.prajwal.shopsphere.dto.CustomerDetailsResponse;
import com.prajwal.shopsphere.dto.CustomerOrderHistoryResponse;
import com.prajwal.shopsphere.dto.CustomerResponse;
import com.prajwal.shopsphere.service.CustomerService;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/customers")
public class AdminCustomerController {

    private final CustomerService customerService;

    public AdminCustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    // Get all customers with search and status filtering
    @GetMapping
    public Page<CustomerResponse> getCustomers(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Boolean enabled,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {

        return customerService.getCustomers(
                keyword,
                enabled,
                page,
                size,
                sortBy,
                direction
        );
    }

    // Get a customer's basic profile
    @GetMapping("/{customerId}")
    public CustomerResponse getCustomerById(
            @PathVariable Long customerId) {

        return customerService.getCustomerById(customerId);
    }

 // Block a customer
 @PatchMapping("/{customerId}/block")
 public CustomerResponse blockCustomer(
         @PathVariable Long customerId) {

     return customerService.blockCustomer(customerId);
 }

 // Unblock a customer
 @PatchMapping("/{customerId}/unblock")
 public CustomerResponse unblockCustomer(
         @PathVariable Long customerId) {

     return customerService.unblockCustomer(customerId);
 }

 // Get customer's order history
 @GetMapping("/{customerId}/orders")
 public List<CustomerOrderHistoryResponse> getCustomerOrderHistory(
         @PathVariable Long customerId) {

     return customerService.getCustomerOrderHistory(customerId);
 }

 // Get total number of customer's orders
 @GetMapping("/{customerId}/orders/count")
 public long getTotalCustomerOrders(
         @PathVariable Long customerId) {

     return customerService.getTotalCustomerOrders(customerId);
 }

 // Get customer's total spending
 @GetMapping("/{customerId}/orders/total-spending")
 public BigDecimal getCustomerTotalSpending(
         @PathVariable Long customerId) {

     return customerService.getCustomerTotalSpending(customerId);
 }
 @GetMapping("/{customerId}/details")
 public CustomerDetailsResponse getCustomerDetails(
         @PathVariable Long customerId) {

     return customerService.getCustomerDetails(customerId);
 }
}
