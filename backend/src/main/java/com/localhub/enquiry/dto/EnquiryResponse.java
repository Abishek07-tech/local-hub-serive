package com.localhub.enquiry.dto;

import com.localhub.enquiry.entity.Enquiry;
import com.localhub.enquiry.entity.EnquiryCostSnapshot;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record EnquiryResponse(
        Long id,
        Long listingId,
        String listingTitle,
        String locality,
        String customerName,
        String customerEmail,
        String message,
        String status,
        String ownerReply,
        BigDecimal snapshotMonthlyRent,
        BigDecimal snapshotDeposit,
        BigDecimal snapshotEstimatedMonthlyCost,
        BigDecimal snapshotInitialPayment,
        OffsetDateTime createdAt
) {
    public static EnquiryResponse from(Enquiry e) {
        EnquiryCostSnapshot s = e.getCostSnapshot();
        return new EnquiryResponse(
                e.getId(),
                e.getListing().getId(),
                e.getListing().getProperty().getTitle(),
                e.getListing().getProperty().getLocation().getLocality(),
                e.getCustomer().getFullName(),
                e.getCustomer().getEmail(),
                e.getMessage(),
                e.getStatus(),
                e.getOwnerReply(),
                s != null ? s.getMonthlyRent() : null,
                s != null ? s.getDeposit() : null,
                s != null ? s.getEstimatedMonthlyCost() : null,
                s != null ? s.getInitialPayment() : null,
                e.getCreatedAt()
        );
    }
}

