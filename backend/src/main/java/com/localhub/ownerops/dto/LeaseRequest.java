package com.localhub.ownerops.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

public record LeaseRequest(
        @NotBlank String propertyTitle,
        @NotBlank String tenantName,
        String tenantEmail,
        String tenantPhone,
        @NotNull LocalDate moveInDate,
        @NotNull LocalDate leaseEndDate,
        @NotNull BigDecimal monthlyRent,
        @NotNull BigDecimal depositAmount
) {}
