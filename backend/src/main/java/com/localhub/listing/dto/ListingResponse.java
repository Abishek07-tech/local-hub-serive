package com.localhub.listing.dto;

import com.localhub.listing.entity.Listing;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record ListingResponse(
        Long id,
        Long propertyId,
        String title,
        String propertyType,
        int bedrooms,
        String addressLine,
        String description,
        Long locationId,
        String locality,
        String city,
        String ownerName,
        String status,
        BigDecimal monthlyRent,
        BigDecimal maintenance,
        BigDecimal deposit,
        BigDecimal brokerage,
        BigDecimal estimatedMonthlyCost,
        BigDecimal initialPayment,
        OffsetDateTime lastConfirmedAt,
        OffsetDateTime publishedAt
) {
    public static ListingResponse from(Listing l) {
        BigDecimal monthly = l.getMonthlyRent().add(l.getMaintenance());
        BigDecimal initial = monthly.add(l.getDeposit()).add(l.getBrokerage());
        return new ListingResponse(
                l.getId(),
                l.getProperty().getId(),
                l.getProperty().getTitle(),
                l.getProperty().getPropertyType(),
                l.getProperty().getBedrooms(),
                l.getProperty().getAddressLine(),
                l.getProperty().getDescription(),
                l.getProperty().getLocation().getId(),
                l.getProperty().getLocation().getLocality(),
                l.getProperty().getLocation().getCity(),
                l.getProperty().getOwner().getFullName(),
                l.getStatus(),
                l.getMonthlyRent(),
                l.getMaintenance(),
                l.getDeposit(),
                l.getBrokerage(),
                monthly,
                initial,
                l.getLastConfirmedAt(),
                l.getPublishedAt()
        );
    }
}

