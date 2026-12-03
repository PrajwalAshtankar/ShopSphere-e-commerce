
package com.prajwal.shopsphere.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.prajwal.shopsphere.entity.Role;
import com.prajwal.shopsphere.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByEmailAndIdNot(String email, Long id);

    boolean existsByMobileNumber(String mobileNumber);

    boolean existsByMobileNumberAndIdNot(String mobileNumber, Long id);

    // Customer listing with search and account-status filters
    @Query(
        value = """
            SELECT u FROM User u
            WHERE u.role = :role
            AND (
                :keyword IS NULL OR :keyword = ''
                OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR u.mobileNumber LIKE CONCAT('%', :keyword, '%')
            )
            AND (
                :enabled IS NULL OR u.enabled = :enabled
            )
            """,
        countQuery = """
            SELECT COUNT(u) FROM User u
            WHERE u.role = :role
            AND (
                :keyword IS NULL OR :keyword = ''
                OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR u.mobileNumber LIKE CONCAT('%', :keyword, '%')
            )
            AND (
                :enabled IS NULL OR u.enabled = :enabled
            )
            """
    )
    Page<User> searchCustomers(
        @Param("role") Role role,
        @Param("keyword") String keyword,
        @Param("enabled") Boolean enabled,
        Pageable pageable
    );
}
