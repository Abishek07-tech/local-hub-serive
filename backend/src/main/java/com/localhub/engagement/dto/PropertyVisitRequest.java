package com.localhub.engagement.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record PropertyVisitRequest(
        @NotNull Long listingId,
        @NotBlank String visitType,
        @NotNull LocalDate visitDate,
        @NotBlank String timeSlot,
        String notes
) {}
