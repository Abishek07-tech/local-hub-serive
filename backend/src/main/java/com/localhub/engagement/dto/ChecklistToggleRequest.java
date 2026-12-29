package com.localhub.engagement.dto;

import jakarta.validation.constraints.NotBlank;

public record ChecklistToggleRequest(
        @NotBlank String itemKey,
        boolean completed
) {}
