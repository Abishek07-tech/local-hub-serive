package com.localhub.property.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PropertyRequest(
        @NotNull(message = "Location is required")
        Long locationId,

        @NotBlank(message = "Title is required")
        @Size(max = 200)
        String title,

        @NotBlank(message = "Property type is required")
        @Size(max = 50)
        String propertyType,

        @Min(value = 0, message = "Bedrooms cannot be negative")
        int bedrooms,

        @NotBlank(message = "Address line is required")
        @Size(max = 300)
        String addressLine,

        String description
) {}

