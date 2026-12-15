package com.localhub.homepassport.controller;

import com.localhub.common.ApiResponse;
import com.localhub.common.ResourceNotFoundException;
import com.localhub.homepassport.entity.HomePassport;
import com.localhub.homepassport.repository.HomePassportRepository;
import com.localhub.property.entity.Property;
import com.localhub.property.repository.PropertyRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/home-passports")
public class HomePassportController {

    private final HomePassportRepository passportRepository;
    private final PropertyRepository propertyRepository;

    public HomePassportController(
            HomePassportRepository passportRepository,
            PropertyRepository propertyRepository
    ) {
        this.passportRepository = passportRepository;
        this.propertyRepository = propertyRepository;
    }

    @PostMapping("/property/{propertyId}")
    @PreAuthorize("hasRole('OWNER')")
    public ApiResponse<HomePassport> createOrUpdate(
            @PathVariable Long propertyId,
            Authentication auth,
            @RequestBody Map<String, String> body
    ) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found"));
        if (!property.getOwner().getEmail().equals(auth.getName())) {
            throw new AccessDeniedException("You do not own this property");
        }

        HomePassport passport = passportRepository.findByPropertyId(propertyId)
                .orElseGet(() -> {
                    HomePassport hp = new HomePassport();
                    hp.setProperty(property);
                    return hp;
                });
        passport.setNotes(body.get("notes"));
        return ApiResponse.ok("Home Passport saved", passportRepository.save(passport));
    }

    @GetMapping("/property/{propertyId}")
    public ApiResponse<HomePassport> getByProperty(@PathVariable Long propertyId) {
        HomePassport passport = passportRepository.findByPropertyId(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Home Passport not found"));
        return ApiResponse.ok("Home Passport fetched", passport);
    }
}

