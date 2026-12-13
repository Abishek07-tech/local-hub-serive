package com.localhub.booking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.OffsetDateTime;

public record BookingRequest(
        @NotNull(message = "Professional ID is required")
        Long professionalId,

        @NotNull(message = "Service ID is required")
        Long serviceId,

        @NotNull(message = "Location ID is required")
        Long locationId,

        @NotNull(message = "Scheduled date/time is required")
        OffsetDateTime scheduledAt,

        @NotBlank(message = "Problem description is required")
        String problemDescription
) {}

