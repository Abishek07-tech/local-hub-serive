package com.localhub.ownerops.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record RentPaymentResponse(
        Long id,
        Long leaseId,
        String tenantName,
        String tenantPhone,
        String propertyTitle,
        String billingMonth,
        BigDecimal monthlyAmount,
        boolean paid,
        OffsetDateTime paidAt
) {}
