package com.prajwal.shopsphere.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.prajwal.shopsphere.entity.Order;
import com.prajwal.shopsphere.entity.OrderStatus;

public interface OrderRepository extends JpaRepository<Order, Long> {

    Optional<Order> findByOrderNumber(String orderNumber);

    List<Order> findByUser_IdOrderByCreatedAtDesc(Long userId);

    boolean existsByOrderNumber(String orderNumber);
    Optional<Order> findByIdAndUser_Id(Long orderId, Long userId);

long countByUser_Id(Long userId);

List<Order> findByUser_IdAndStatusNotOrderByCreatedAtDesc(
        Long userId,
        OrderStatus status
);

}
