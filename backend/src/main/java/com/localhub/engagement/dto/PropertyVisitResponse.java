package com.localhub.engagement.dto;

import java.time.LocalDate;
import java.time.OffsetDateTime;

public record PropertyVisitResponse(
        Long id,
        Long listingId,
        String listingTitle,
        String locality,
        String address,
        String visitType,
        LocalDate visitDate,
        String timeSlot,
        String status,
        String notes,
        OffsetDateTime createdAt
) {}
