package com.localhub.ownerops.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record LeaseResponse(
        Long id,
        String propertyTitle,
        String tenantName,
        String tenantEmail,
        String tenantPhone,
        LocalDate moveInDate,
        LocalDate leaseEndDate,
        BigDecimal monthlyRent,
        BigDecimal depositAmount,
        String status,
        long leaseDaysLeft
) {}
