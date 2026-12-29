package com.localhub.engagement.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record SavedAlertResponse(
        Long id,
        String locality,
        String purpose,
        Integer bedrooms,
        String furnishing,
        BigDecimal maxRent,
        String tenantType,
        boolean active,
        OffsetDateTime createdAt
) {}
