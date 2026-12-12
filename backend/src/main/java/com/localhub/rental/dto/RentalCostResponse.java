package com.localhub.rental.dto;

import com.localhub.rental.entity.RentalCostVersion;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

public record RentalCostResponse(
        Long id,
        Long listingId,
        int versionNumber,
        BigDecimal monthlyRent,
        BigDecimal maintenance,
        BigDecimal deposit,
        BigDecimal brokerage,
        boolean current,
        List<RentalCostItemDto> customItems,
        BigDecimal estimatedMonthlyCost,
        BigDecimal initialPayment,
        OffsetDateTime createdAt
) {
    public static RentalCostResponse from(RentalCostVersion v) {
        List<RentalCostItemDto> items = v.getCustomItems().stream()
                .map(i -> new RentalCostItemDto(i.getLabel(), i.getAmount(), i.getFrequency()))
                .toList();

        BigDecimal customMonthly = v.getCustomItems().stream()
                .filter(i -> "MONTHLY".equalsIgnoreCase(i.getFrequency()))
                .map(i -> i.getAmount())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal customOneTime = v.getCustomItems().stream()
                .filter(i -> "ONE_TIME".equalsIgnoreCase(i.getFrequency()))
                .map(i -> i.getAmount())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal estimatedMonthly = v.getMonthlyRent().add(v.getMaintenance()).add(customMonthly);
        BigDecimal initialPayment = estimatedMonthly.add(v.getDeposit()).add(v.getBrokerage()).add(customOneTime);

        return new RentalCostResponse(
                v.getId(),
                v.getListing().getId(),
                v.getVersionNumber(),
                v.getMonthlyRent(),
                v.getMaintenance(),
                v.getDeposit(),
                v.getBrokerage(),
                v.isCurrent(),
                items,
                estimatedMonthly,
                initialPayment,
                v.getCreatedAt()
        );
    }
}

