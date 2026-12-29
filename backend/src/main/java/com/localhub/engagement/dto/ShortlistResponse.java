package com.localhub.engagement.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record ShortlistResponse(
        Long id,
        Long listingId,
        String title,
        String locality,
        Integer bedrooms,
        BigDecimal monthlyRent,
        BigDecimal deposit,
        BigDecimal maintenance,
        String status,
        OffsetDateTime createdAt
) {}
