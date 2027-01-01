package com.localhub.ownerops.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record RentPaymentRequest(
        Long leaseId,
        @NotBlank String tenantName,
        String tenantPhone,
        @NotBlank String propertyTitle,
        @NotBlank String billingMonth,
        @NotNull BigDecimal monthlyAmount,
        boolean paid
) {}
