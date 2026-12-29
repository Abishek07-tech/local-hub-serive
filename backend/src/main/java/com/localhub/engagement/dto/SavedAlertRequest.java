package com.localhub.engagement.dto;

import java.math.BigDecimal;

public record SavedAlertRequest(
        String locality,
        String purpose,
        Integer bedrooms,
        String furnishing,
        BigDecimal maxRent,
        String tenantType
) {}
