package com.localhub.professional.controller;

import com.localhub.common.ApiResponse;
import com.localhub.professional.dto.AvailabilitySlotDto;
import com.localhub.professional.dto.ProfessionalProfileRequest;
import com.localhub.professional.dto.ProfessionalProfileResponse;
import com.localhub.professional.service.ProfessionalService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/professionals")
public class ProfessionalController {

    private final ProfessionalService professionalService;

    public ProfessionalController(ProfessionalService professionalService) {
        this.professionalService = professionalService;
    }

    @GetMapping
    public ApiResponse<List<ProfessionalProfileResponse>> searchPublic(
            @RequestParam(required = false) Long serviceId,
            @RequestParam(required = false) Long locationId
    ) {
        return ApiResponse.ok("Professionals fetched", professionalService.searchPublic(serviceId, locationId));
    }

    @GetMapping("/{id}")
    public ApiResponse<ProfessionalProfileResponse> getPublicById(@PathVariable Long id) {
        return ApiResponse.ok("Professional fetched", professionalService.getPublicById(id));
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('PROFESSIONAL')")
    public ApiResponse<ProfessionalProfileResponse> getMyProfile(Authentication auth) {
        return ApiResponse.ok("Profile fetched", professionalService.getMyProfile(auth.getName()));
    }

    @PutMapping("/profile")
    @PreAuthorize("hasRole('PROFESSIONAL')")
    public ApiResponse<ProfessionalProfileResponse> upsertProfile(
            Authentication auth,
            @Valid @RequestBody ProfessionalProfileRequest request
    ) {
        return ApiResponse.ok("Profile saved", professionalService.upsertProfile(auth.getName(), request));
    }

    @PutMapping("/availability")
    @PreAuthorize("hasRole('PROFESSIONAL')")
    public ApiResponse<ProfessionalProfileResponse> updateAvailability(
            Authentication auth,
            @Valid @RequestBody List<AvailabilitySlotDto> slots
    ) {
        return ApiResponse.ok("Availability updated", professionalService.updateAvailability(auth.getName(), slots));
    }
}

