package com.localhub.enquiry.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record EnquiryRequest(
        @NotNull(message = "Listing ID is required")
        Long listingId,

        @NotBlank(message = "Enquiry message is required")
        String message
) {}

