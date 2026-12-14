package com.localhub.job.dto;

import com.localhub.job.entity.Job;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

public record JobResponse(
        Long id,
        Long bookingId,
        Long quotationId,
        String serviceName,
        String customerName,
        String professionalName,
        BigDecimal agreedTotal,
        String status,
        String notes,
        OffsetDateTime completedAt,
        List<HistoryItem> history
) {
    public record HistoryItem(String fromStatus, String toStatus, String note, OffsetDateTime changedAt) {}

    public static JobResponse from(Job j) {
        String proName = (j.getBooking().getProfessional().getBusinessName() != null
                && !j.getBooking().getProfessional().getBusinessName().isBlank())
                ? j.getBooking().getProfessional().getBusinessName()
                : j.getBooking().getProfessional().getUser().getFullName();
        return new JobResponse(
                j.getId(),
                j.getBooking().getId(),
                j.getQuotation().getId(),
                j.getBooking().getService().getName(),
                j.getBooking().getCustomer().getFullName(),
                proName,
                j.getQuotation().getTotalAmount(),
                j.getStatus(),
                j.getNotes(),
                j.getCompletedAt(),
                j.getStatusHistory().stream()
                        .map(h -> new HistoryItem(h.getFromStatus(), h.getToStatus(), h.getNote(), h.getChangedAt()))
                        .toList()
        );
    }
}

