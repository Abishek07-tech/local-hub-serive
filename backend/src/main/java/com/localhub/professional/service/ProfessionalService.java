package com.localhub.professional.service;

import com.localhub.common.ResourceNotFoundException;
import com.localhub.location.repository.LocationRepository;
import com.localhub.professional.dto.AvailabilitySlotDto;
import com.localhub.professional.dto.ProfessionalProfileRequest;
import com.localhub.professional.dto.ProfessionalProfileResponse;
import com.localhub.professional.entity.ProfessionalAvailability;
import com.localhub.professional.entity.ProfessionalProfile;
import com.localhub.professional.repository.ProfessionalProfileRepository;
import com.localhub.service.repository.ServiceItemRepository;
import com.localhub.user.entity.User;
import com.localhub.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProfessionalService {

    private final ProfessionalProfileRepository profileRepository;
    private final UserRepository userRepository;
    private final ServiceItemRepository serviceItemRepository;
    private final LocationRepository locationRepository;

    public ProfessionalService(
            ProfessionalProfileRepository profileRepository,
            UserRepository userRepository,
            ServiceItemRepository serviceItemRepository,
            LocationRepository locationRepository
    ) {
        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
        this.serviceItemRepository = serviceItemRepository;
        this.locationRepository = locationRepository;
    }

    @Transactional
    public ProfessionalProfileResponse upsertProfile(String userEmail, ProfessionalProfileRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        ProfessionalProfile profile = profileRepository.findByUserEmail(userEmail)
                .orElseGet(() -> {
                    ProfessionalProfile p = new ProfessionalProfile();
                    p.setUser(user);
                    return p;
                });

        profile.setBusinessName(request.businessName());
        profile.setBio(request.bio());
        profile.setExperienceYears(request.experienceYears());
        profile.setBusiness(request.business());

        if (request.serviceIds() != null) {
            profile.getServices().clear();
            profile.getServices().addAll(serviceItemRepository.findAllById(request.serviceIds()));
        }
        if (request.locationIds() != null) {
            profile.getServiceAreas().clear();
            profile.getServiceAreas().addAll(locationRepository.findAllById(request.locationIds()));
        }

        return ProfessionalProfileResponse.from(profileRepository.save(profile));
    }

    @Transactional
    public ProfessionalProfileResponse updateAvailability(String userEmail, List<AvailabilitySlotDto> slots) {
        ProfessionalProfile profile = profileRepository.findByUserEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Create your professional profile first"));

        profile.getAvailabilitySlots().clear();
        for (AvailabilitySlotDto dto : slots) {
            ProfessionalAvailability slot = new ProfessionalAvailability();
            slot.setProfessional(profile);
            slot.setDayOfWeek(dto.dayOfWeek().trim().toUpperCase());
            slot.setStartTime(dto.startTime());
            slot.setEndTime(dto.endTime());
            slot.setAvailable(dto.available());
            profile.getAvailabilitySlots().add(slot);
        }

        return ProfessionalProfileResponse.from(profileRepository.save(profile));
    }

    @Transactional(readOnly = true)
    public ProfessionalProfileResponse getMyProfile(String userEmail) {
        return profileRepository.findByUserEmail(userEmail)
                .map(ProfessionalProfileResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Professional profile not found"));
    }

    @Transactional(readOnly = true)
    public List<ProfessionalProfileResponse> searchPublic(Long serviceId, Long locationId) {
        return profileRepository.searchProfessionals(serviceId, locationId)
                .stream()
                .map(ProfessionalProfileResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProfessionalProfileResponse getPublicById(Long id) {
        return profileRepository.findById(id)
                .map(ProfessionalProfileResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Professional not found"));
    }
}

