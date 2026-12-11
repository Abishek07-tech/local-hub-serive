package com.localhub.property.dto;

import com.localhub.property.entity.Property;
import java.time.OffsetDateTime;

public record PropertyResponse(
        Long id,
        Long ownerId,
        String ownerName,
        Long locationId,
        String locality,
        String city,
        String title,
        String propertyType,
        int bedrooms,
        String addressLine,
        String description,
        OffsetDateTime createdAt
) {
    public static PropertyResponse from(Property p) {
        return new PropertyResponse(
                p.getId(),
                p.getOwner().getId(),
                p.getOwner().getFullName(),
                p.getLocation().getId(),
                p.getLocation().getLocality(),
                p.getLocation().getCity(),
                p.getTitle(),
                p.getPropertyType(),
                p.getBedrooms(),
                p.getAddressLine(),
                p.getDescription(),
                p.getCreatedAt()
        );
    }
}

