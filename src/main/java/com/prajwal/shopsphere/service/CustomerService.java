
package com.prajwal.shopsphere.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.prajwal.shopsphere.dto.CustomerDetailsResponse;
import com.prajwal.shopsphere.dto.CustomerOrderHistoryResponse;
import com.prajwal.shopsphere.dto.CustomerResponse;
import com.prajwal.shopsphere.entity.Order;
import com.prajwal.shopsphere.entity.OrderStatus;
import com.prajwal.shopsphere.entity.Role;
import com.prajwal.shopsphere.entity.User;
import com.prajwal.shopsphere.exception.ResourceNotFoundException;
import com.prajwal.shopsphere.repository.OrderRepository;
import com.prajwal.shopsphere.repository.UserRepository;

@Service
@Transactional(readOnly = true)
public class CustomerService {
	private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    public CustomerService(UserRepository userRepository,OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
		this.userRepository = userRepository;
    }

    // Get customers with search, status filter and pagination
    public Page<CustomerResponse> getCustomers(
            String keyword,
            Boolean enabled,
            int page,
            int size,
            String sortBy,
            String direction) {

        if (page < 0) {
            throw new IllegalArgumentException(
                    "Page number cannot be negative."
            );
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Page size must be between 1 and 100."
            );
        }

        // Only allow safe sorting fields
        if (!java.util.List.of(
                "id", "fullName", "email", "createdAt"
        ).contains(sortBy)) {
            throw new IllegalArgumentException(
                    "Invalid sort field: " + sortBy
            );
        }

        Sort.Direction sortDirection =
                "desc".equalsIgnoreCase(direction)
                        ? Sort.Direction.DESC
                        : Sort.Direction.ASC;

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(sortDirection, sortBy)
        );

        String searchKeyword =
                keyword == null ? "" : keyword.trim();

        Page<User> customers = userRepository.searchCustomers(
                Role.CUSTOMER,
                searchKeyword,
                enabled,
                pageable
        );

        return customers.map(this::convertToResponse);
    }

    // Get one customer by ID
    public CustomerResponse getCustomerById(Long customerId) {

        User customer = userRepository.findById(customerId)
                .filter(user -> user.getRole() == Role.CUSTOMER)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Customer not found with ID: " + customerId
                        )
                );

        return convertToResponse(customer);
    }

    // Convert User entity into safe response DTO
    private CustomerResponse convertToResponse(User user) {

        return new CustomerResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getMobileNumber(),
                user.getEnabled(),
                user.getCreatedAt()
        );
    }

@Transactional
public CustomerResponse blockCustomer(Long customerId) {

    User customer = userRepository.findById(customerId)
            .filter(user -> user.getRole() == Role.CUSTOMER)
            .orElseThrow(() -> new ResourceNotFoundException(
                    "Customer not found with ID: " + customerId
            ));

    if (!customer.getEnabled()) {
        throw new IllegalStateException("Customer is already blocked.");
    }

    customer.setEnabled(false);

    User savedCustomer = userRepository.save(customer);

    return convertToResponse(savedCustomer);
}

@Transactional
public CustomerResponse unblockCustomer(Long customerId) {

    User customer = userRepository.findById(customerId)
            .filter(user -> user.getRole() == Role.CUSTOMER)
            .orElseThrow(() -> new ResourceNotFoundException(
                    "Customer not found with ID: " + customerId
            ));

    if (customer.getEnabled()) {
        throw new IllegalStateException("Customer is already active.");
    }

    customer.setEnabled(true);

    User savedCustomer = userRepository.save(customer);

    return convertToResponse(savedCustomer);
}

public List<CustomerOrderHistoryResponse> getCustomerOrderHistory(
        Long customerId) {

    // Verify that customer exists
    getCustomerById(customerId);

    List<Order> orders =
            orderRepository.findByUser_IdAndStatusNotOrderByCreatedAtDesc(
                    customerId,
                    OrderStatus.CANCELLED
            );

    return orders.stream()
			.map(order -> new CustomerOrderHistoryResponse(
                    order.getId(),
                    order.getOrderNumber(),
                    order.getStatus(),
                    order.getPaymentMethod(),
                    order.getPaymentStatus(),
                    order.getTotalAmount(),
                    order.getCreatedAt(),
                    order.getItems().size()
            ))
            .toList();
}

public long getTotalCustomerOrders(Long customerId) {

    getCustomerById(customerId);

    return orderRepository.countByUser_Id(customerId);
}

public BigDecimal getCustomerTotalSpending(Long customerId) {

    getCustomerById(customerId);

    List<Order> orders =
            orderRepository.findByUser_IdAndStatusNotOrderByCreatedAtDesc(
                    customerId,
                    OrderStatus.CANCELLED
            );

    return orders.stream()
            .map(Order::getTotalAmount)
            .filter(amount -> amount != null)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
}


public CustomerDetailsResponse getCustomerDetails(Long customerId) {

    // Get customer profile
    CustomerResponse customer = getCustomerById(customerId);

    // Get total order count
    long totalOrders = getTotalCustomerOrders(customerId);

    // Get total spending
    BigDecimal totalSpending =
            getCustomerTotalSpending(customerId);

    // Get total items purchased (excluding cancelled orders)
    List<Order> orders =
            orderRepository.findByUser_IdAndStatusNotOrderByCreatedAtDesc(
                    customerId,
                    OrderStatus.CANCELLED
            );

    int totalItemsPurchased = orders.stream()
            .mapToInt(order -> order.getItems().size())
            .sum();

    return new CustomerDetailsResponse(
            customer,
            totalOrders,
            totalSpending,
            totalItemsPurchased
    );
}

}
