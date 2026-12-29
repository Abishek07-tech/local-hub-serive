package com.localhub.engagement.controller;

import com.localhub.common.ApiResponse;
import com.localhub.engagement.dto.*;
import com.localhub.engagement.service.EngagementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/engagement")
public class EngagementController {

    private final EngagementService engagementService;

    public EngagementController(EngagementService engagementService) {
        this.engagementService = engagementService;
    }

    // ---- Shortlists ----

    @GetMapping("/shortlists")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<List<ShortlistResponse>> getShortlists(Authentication auth) {
        return ApiResponse.ok("Shortlists fetched", engagementService.getMyShortlists(auth.getName()));
    }

    @PostMapping("/shortlists/{listingId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<ShortlistResponse>> addShortlist(
            Authentication auth,
            @PathVariable Long listingId
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Listing shortlisted", engagementService.addShortlist(auth.getName(), listingId)));
    }

    @DeleteMapping("/shortlists/{listingId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<Void> removeShortlist(Authentication auth, @PathVariable Long listingId) {
        engagementService.removeShortlist(auth.getName(), listingId);
        return ApiResponse.ok("Listing removed from shortlist", null);
    }

    // ---- Property Visits ----

    @GetMapping("/visits/my")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<List<PropertyVisitResponse>> getMyVisits(Authentication auth) {
        return ApiResponse.ok("Customer visits fetched", engagementService.getMyVisits(auth.getName()));
    }

    @GetMapping("/visits/owner")
    @PreAuthorize("hasRole('OWNER')")
    public ApiResponse<List<PropertyVisitResponse>> getOwnerVisits(Authentication auth) {
        return ApiResponse.ok("Owner visits fetched", engagementService.getOwnerVisits(auth.getName()));
    }

    @PostMapping("/visits")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<PropertyVisitResponse>> createVisit(
            Authentication auth,
            @Valid @RequestBody PropertyVisitRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Visit scheduled", engagementService.createVisit(auth.getName(), request)));
    }

    @PatchMapping("/visits/{id}/status")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'OWNER')")
    public ApiResponse<PropertyVisitResponse> updateVisitStatus(
            @PathVariable Long id,
            Authentication auth,
            @RequestBody Map<String, String> body
    ) {
        String status = body.getOrDefault("status", "");
        return ApiResponse.ok("Visit status updated", engagementService.updateVisitStatus(id, auth.getName(), status));
    }

    // ---- Saved Alerts ----

    @GetMapping("/alerts")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<List<SavedAlertResponse>> getAlerts(Authentication auth) {
        return ApiResponse.ok("Saved alerts fetched", engagementService.getMyAlerts(auth.getName()));
    }

    @PostMapping("/alerts")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<SavedAlertResponse>> createAlert(
            Authentication auth,
            @RequestBody SavedAlertRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Saved alert created", engagementService.createAlert(auth.getName(), request)));
    }

    @DeleteMapping("/alerts/{id}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<Void> deleteAlert(Authentication auth, @PathVariable Long id) {
        engagementService.deleteAlert(auth.getName(), id);
        return ApiResponse.ok("Saved alert deleted", null);
    }

    // ---- Move-In Checklist ----

    @GetMapping("/checklist")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<List<ChecklistItemResponse>> getChecklist(Authentication auth) {
        return ApiResponse.ok("Checklist fetched", engagementService.getMyChecklist(auth.getName()));
    }

    @PutMapping("/checklist")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<ChecklistItemResponse> toggleChecklist(
            Authentication auth,
            @Valid @RequestBody ChecklistToggleRequest request
    ) {
        return ApiResponse.ok("Checklist updated", engagementService.toggleChecklistItem(auth.getName(), request));
    }
}
