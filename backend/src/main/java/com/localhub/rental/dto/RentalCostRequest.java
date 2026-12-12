package com.localhub.rental.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

public record RentalCostRequest(
        @NotNull(message = "Monthly rent is required")
        @DecimalMin(value = "0.0")
        BigDecimal monthlyRent,

        @DecimalMin(value = "0.0")
        BigDecimal maintenance,

        @DecimalMin(value = "0.0")
        BigDecimal deposit,

        @DecimalMin(value = "0.0")
        BigDecimal brokerage,

        @Valid
        List<RentalCostItemDto> customItems
) {}

