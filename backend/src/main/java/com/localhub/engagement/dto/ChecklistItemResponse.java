package com.localhub.engagement.dto;

import java.time.OffsetDateTime;

public record ChecklistItemResponse(
        Long id,
        String itemKey,
        boolean completed,
        OffsetDateTime updatedAt
) {}
