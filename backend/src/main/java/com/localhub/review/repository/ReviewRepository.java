package com.localhub.review.repository;

import com.localhub.review.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    boolean existsByJobId(Long jobId);
    List<Review> findByJobBookingProfessionalIdOrderByCreatedAtDesc(Long professionalId);
}

