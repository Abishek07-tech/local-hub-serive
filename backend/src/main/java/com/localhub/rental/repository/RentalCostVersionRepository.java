package com.localhub.rental.repository;

import com.localhub.rental.entity.RentalCostVersion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RentalCostVersionRepository extends JpaRepository<RentalCostVersion, Long> {
    Optional<RentalCostVersion> findByListingIdAndCurrentTrue(Long listingId);
    List<RentalCostVersion> findByListingIdOrderByVersionNumberDesc(Long listingId);
}

