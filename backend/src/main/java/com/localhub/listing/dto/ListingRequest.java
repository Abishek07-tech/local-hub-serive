package com.localhub.listing.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record ListingRequest(
        @NotNull(message = "Property ID is required")
        Long propertyId,

        @NotNull(message = "Monthly rent is required")
        @DecimalMin(value = "0.0", message = "Monthly rent must be >= 0")
        BigDecimal monthlyRent,

        @DecimalMin(value = "0.0", message = "Maintenance must be >= 0")
        BigDecimal maintenance,

        @DecimalMin(value = "0.0", message = "Deposit must be >= 0")
        BigDecimal deposit,

        @DecimalMin(value = "0.0", message = "Brokerage must be >= 0")
        BigDecimal brokerage,

        boolean publishNow
) {}

