package com.localhub.engagement.repository;

import com.localhub.engagement.entity.Shortlist;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ShortlistRepository extends JpaRepository<Shortlist, Long> {
    List<Shortlist> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Shortlist> findByUserIdAndListingId(Long userId, Long listingId);
    boolean existsByUserIdAndListingId(Long userId, Long listingId);
}
