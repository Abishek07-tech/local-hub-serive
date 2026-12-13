package com.localhub.professional.dto;

import com.localhub.location.entity.Location;
import com.localhub.professional.entity.ProfessionalProfile;
import com.localhub.service.entity.ServiceItem;

import java.util.List;

public record ProfessionalProfileResponse(
        Long id,
        Long userId,
        String fullName,
        String email,
        String businessName,
        String bio,
        int experienceYears,
        boolean business,
        List<ServiceSummary> services,
        List<LocationSummary> serviceAreas,
        List<AvailabilitySlotDto> availabilitySlots
) {
    public record ServiceSummary(Long id, String name, String categoryName) {}
    public record LocationSummary(Long id, String locality, String pincode) {}

    public static ProfessionalProfileResponse from(ProfessionalProfile p) {
        return new ProfessionalProfileResponse(
                p.getId(),
                p.getUser().getId(),
                p.getUser().getFullName(),
                p.getUser().getEmail(),
                p.getBusinessName(),
                p.getBio(),
                p.getExperienceYears(),
                p.isBusiness(),
                p.getServices().stream()
                        .map(s -> new ServiceSummary(s.getId(), s.getName(), s.getCategory().getName()))
                        .toList(),
                p.getServiceAreas().stream()
                        .map(l -> new LocationSummary(l.getId(), l.getLocality(), l.getPincode()))
                        .toList(),
                p.getAvailabilitySlots().stream()
                        .map(a -> new AvailabilitySlotDto(a.getDayOfWeek(), a.getStartTime(), a.getEndTime(), a.isAvailable()))
                        .toList()
        );
    }
}

