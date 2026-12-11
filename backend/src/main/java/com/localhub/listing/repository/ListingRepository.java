package com.localhub.listing.repository;

import com.localhub.listing.entity.Listing;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface ListingRepository extends JpaRepository<Listing, Long> {

    List<Listing> findByPropertyOwnerEmailOrderByCreatedAtDesc(String email);

    @Query("""
            SELECT l FROM Listing l
            WHERE l.status = 'AVAILABLE'
              AND (:locationId IS NULL OR l.property.location.id = :locationId)
              AND (:maxRent IS NULL OR l.monthlyRent <= :maxRent)
              AND (:bedrooms IS NULL OR l.property.bedrooms = :bedrooms)
              AND (:propertyType IS NULL OR UPPER(l.property.propertyType) = UPPER(:propertyType))
            ORDER BY l.publishedAt DESC, l.createdAt DESC
            """)
    List<Listing> searchAvailable(
            @Param("locationId") Long locationId,
            @Param("maxRent") BigDecimal maxRent,
            @Param("bedrooms") Integer bedrooms,
            @Param("propertyType") String propertyType
    );
}

