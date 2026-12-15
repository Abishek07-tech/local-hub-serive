package com.localhub.admin.controller;

import com.localhub.audit.service.AuditService;
import com.localhub.common.ApiResponse;
import com.localhub.common.ResourceNotFoundException;
import com.localhub.dispute.entity.Dispute;
import com.localhub.dispute.repository.DisputeRepository;
import com.localhub.listing.dto.ListingResponse;
import com.localhub.listing.entity.Listing;
import com.localhub.listing.repository.ListingRepository;
import com.localhub.professional.dto.ProfessionalProfileResponse;
import com.localhub.professional.repository.ProfessionalProfileRepository;
import com.localhub.user.dto.UserResponse;
import com.localhub.user.entity.User;
import com.localhub.user.repository.UserRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;
    private final ListingRepository listingRepository;
    private final ProfessionalProfileRepository professionalRepository;
    private final DisputeRepository disputeRepository;
    private final AuditService auditService;

    public AdminController(
            UserRepository userRepository,
            ListingRepository listingRepository,
            ProfessionalProfileRepository professionalRepository,
            DisputeRepository disputeRepository,
            AuditService auditService
    ) {
        this.userRepository = userRepository;
        this.listingRepository = listingRepository;
        this.professionalRepository = professionalRepository;
        this.disputeRepository = disputeRepository;
        this.auditService = auditService;
    }

    @GetMapping("/users")
    public ApiResponse<List<UserResponse>> listUsers() {
        return ApiResponse.ok("Users fetched", userRepository.findAll().stream().map(UserResponse::from).toList());
    }

    @PatchMapping("/users/{id}/toggle-active")
    public ApiResponse<UserResponse> toggleUserActive(@PathVariable Long id, Authentication auth) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setActive(!user.isActive());
        User saved = userRepository.save(user);
        auditService.log(auth.getName(), "ADMIN_TOGGLE_USER", "USER", saved.getId(), "active=" + saved.isActive());
        return ApiResponse.ok("User status updated", UserResponse.from(saved));
    }

    @GetMapping("/listings")
    public ApiResponse<List<ListingResponse>> listAllListings() {
        return ApiResponse.ok("Listings fetched", listingRepository.findAll().stream().map(ListingResponse::from).toList());
    }

    @PatchMapping("/listings/{id}/moderate")
    public ApiResponse<ListingResponse> moderateListing(
            @PathVariable Long id,
            Authentication auth,
            @RequestBody Map<String, String> body
    ) {
        Listing listing = listingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found"));
        String status = body.getOrDefault("status", "UNAVAILABLE").trim().toUpperCase();
        listing.setStatus(status);
        Listing saved = listingRepository.save(listing);
        auditService.log(auth.getName(), "ADMIN_MODERATE_LISTING", "LISTING", saved.getId(), "status=" + status);
        return ApiResponse.ok("Listing moderated", ListingResponse.from(saved));
    }

    @GetMapping("/professionals")
    public ApiResponse<List<ProfessionalProfileResponse>> listProfessionals() {
        return ApiResponse.ok(
                "Professionals fetched",
                professionalRepository.findAll().stream().map(ProfessionalProfileResponse::from).toList()
        );
    }

    @GetMapping("/disputes")
    public ApiResponse<List<Dispute>> listDisputes() {
        return ApiResponse.ok("Disputes fetched", disputeRepository.findAllByOrderByCreatedAtDesc());
    }
}

