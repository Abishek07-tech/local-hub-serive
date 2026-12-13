package com.localhub.professional.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import java.util.List;

public record ProfessionalProfileRequest(
        @Size(max = 200)
        String businessName,

        String bio,

        @Min(value = 0, message = "Experience years cannot be negative")
        int experienceYears,

        boolean business,

        List<Long> serviceIds,

        List<Long> locationIds
) {}

