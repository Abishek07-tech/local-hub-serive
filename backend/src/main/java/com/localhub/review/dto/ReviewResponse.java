package com.localhub.review.dto;

import com.localhub.review.entity.Review;
import java.time.OffsetDateTime;

public record ReviewResponse(
        Long id,
        Long jobId,
        String customerName,
        int rating,
        String comment,
        OffsetDateTime createdAt
) {
    public static ReviewResponse from(Review r) {
        return new ReviewResponse(
                r.getId(),
                r.getJob().getId(),
                r.getCustomer().getFullName(),
                r.getRating(),
                r.getComment(),
                r.getCreatedAt()
        );
    }
}

