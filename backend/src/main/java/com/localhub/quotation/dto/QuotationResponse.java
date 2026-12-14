package com.localhub.quotation.dto;

import com.localhub.quotation.entity.Quotation;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;

public record QuotationResponse(
        Long id,
        Long bookingId,
        String serviceName,
        String customerName,
        String professionalName,
        int versionNumber,
        BigDecimal inspectionCharge,
        BigDecimal labourCharge,
        BigDecimal materialsCharge,
        BigDecimal taxes,
        BigDecimal totalAmount,
        String workDescription,
        LocalDate validUntil,
        String status,
        OffsetDateTime createdAt
) {
    public static QuotationResponse from(Quotation q) {
        String proName = (q.getBooking().getProfessional().getBusinessName() != null
                && !q.getBooking().getProfessional().getBusinessName().isBlank())
                ? q.getBooking().getProfessional().getBusinessName()
                : q.getBooking().getProfessional().getUser().getFullName();
        return new QuotationResponse(
                q.getId(),
                q.getBooking().getId(),
                q.getBooking().getService().getName(),
                q.getBooking().getCustomer().getFullName(),
                proName,
                q.getVersionNumber(),
                q.getInspectionCharge(),
                q.getLabourCharge(),
                q.getMaterialsCharge(),
                q.getTaxes(),
                q.getTotalAmount(),
                q.getWorkDescription(),
                q.getValidUntil(),
                q.getStatus(),
                q.getCreatedAt()
        );
    }
}

