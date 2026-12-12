package com.localhub.rental.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record RentalCostItemDto(
        @NotBlank(message = "Item label is required")
        String label,

        @NotNull(message = "Amount is required")
        @DecimalMin(value = "0.0", message = "Amount must be >= 0")
        BigDecimal amount,

        @NotBlank(message = "Frequency is required (MONTHLY or ONE_TIME)")
        String frequency
) {}

