package com.localhub.ownerops.dto;

import java.time.OffsetDateTime;

public record OwnerNoteResponse(
        Long id,
        String title,
        String content,
        String mediaName,
        String mediaType,
        OffsetDateTime createdAt
) {}
