package com.localhub.ownerops.dto;

import jakarta.validation.constraints.NotBlank;

public record OwnerNoteRequest(
        @NotBlank String title,
        String content,
        String mediaName,
        String mediaType
) {}
