package com.prajwal.shopsphere.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.prajwal.shopsphere.entity.OrderItem;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
}
