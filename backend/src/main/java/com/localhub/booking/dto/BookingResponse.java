package com.localhub.booking.dto;

import com.localhub.booking.entity.Booking;
import java.time.OffsetDateTime;

public record BookingResponse(
        Long id,
        Long professionalId,
        String professionalName,
        String customerName,
        String customerEmail,
        String serviceName,
        String locality,
        OffsetDateTime scheduledAt,
        String problemDescription,
        String status,
        OffsetDateTime createdAt
) {
    public static BookingResponse from(Booking b) {
        String proName = (b.getProfessional().getBusinessName() != null && !b.getProfessional().getBusinessName().isBlank())
                ? b.getProfessional().getBusinessName()
                : b.getProfessional().getUser().getFullName();
        return new BookingResponse(
                b.getId(),
                b.getProfessional().getId(),
                proName,
                b.getCustomer().getFullName(),
                b.getCustomer().getEmail(),
                b.getService().getName(),
                b.getLocation().getLocality(),
                b.getScheduledAt(),
                b.getProblemDescription(),
                b.getStatus(),
                b.getCreatedAt()
        );
    }
}

