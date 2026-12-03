package com.prajwal.shopsphere.repository;

import java.math.BigDecimal;
import java.util.Optional;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.prajwal.shopsphere.entity.Product;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
	@Query("""
			SELECT p FROM Product p
			WHERE
			    (:keyword IS NULL OR
			        LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
			        LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%')))
			AND (:categoryId IS NULL OR p.category.id = :categoryId)
			AND (:minPrice IS NULL OR p.price >= :minPrice)
			AND (:maxPrice IS NULL OR p.price <= :maxPrice)
			""")
	Page<Product> searchProducts(@Param("keyword") String keyword, @Param("categoryId") Long categoryId,
			@Param("minPrice") BigDecimal minPrice, @Param("maxPrice") BigDecimal maxPrice, Pageable pageable);

	long countByActiveTrue();

	long countByActiveFalse();

	long countByStockQuantity(Integer stockQuantity);

	long countByStockQuantityGreaterThanAndStockQuantityLessThanEqual(Integer min, Integer max);

	@Query("SELECT COALESCE(SUM(p.stockQuantity), 0) FROM Product p")
	Long getTotalStock();
	
	boolean existsByCategory_Id(Long categoryId);
	
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("SELECT p FROM Product p WHERE p.id = :productId")
	Optional<Product> findByIdForUpdate(@Param("productId") Long productId);

}
