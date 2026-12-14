package com.localhub.quotation.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

public record QuotationRequest(
        @NotNull(message = "Booking ID is required")
        Long bookingId,

        @DecimalMin(value = "0.0")
        BigDecimal inspectionCharge,

        @DecimalMin(value = "0.0")
        BigDecimal labourCharge,

        @DecimalMin(value = "0.0")
        BigDecimal materialsCharge,

        @DecimalMin(value = "0.0")
        BigDecimal taxes,

        @NotBlank(message = "Work description is required")
        String workDescription,

        LocalDate validUntil
) {}

