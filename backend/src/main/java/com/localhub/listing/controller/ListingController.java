package com.localhub.listing.controller;

import com.localhub.common.ApiResponse;
import com.localhub.listing.dto.ListingRequest;
import com.localhub.listing.dto.ListingResponse;
import com.localhub.listing.service.ListingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/listings")
public class ListingController {

    private final ListingService listingService;

    public ListingController(ListingService listingService) {
        this.listingService = listingService;
    }

    @GetMapping
    public ApiResponse<List<ListingResponse>> searchPublic(
            @RequestParam(required = false) Long locationId,
            @RequestParam(required = false) BigDecimal maxRent,
            @RequestParam(required = false) Integer bedrooms,
            @RequestParam(required = false) String propertyType
    ) {
        return ApiResponse.ok(
                "Listings fetched",
                listingService.searchPublic(locationId, maxRent, bedrooms, propertyType)
        );
    }

    @GetMapping("/{id}")
    public ApiResponse<ListingResponse> getPublicById(@PathVariable Long id) {
        return ApiResponse.ok("Listing fetched", listingService.getPublicById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<ApiResponse<ListingResponse>> create(
            Authentication auth,
            @Valid @RequestBody ListingRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Listing created", listingService.create(auth.getName(), request)));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('OWNER')")
    public ApiResponse<List<ListingResponse>> getMyListings(Authentication auth) {
        return ApiResponse.ok("Owner listings fetched", listingService.getMyListings(auth.getName()));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('OWNER')")
    public ApiResponse<ListingResponse> updateStatus(
            @PathVariable Long id,
            Authentication auth,
            @RequestBody Map<String, String> body
    ) {
        String status = body.getOrDefault("status", "");
        return ApiResponse.ok("Listing status updated", listingService.updateStatus(id, auth.getName(), status));
    }
}

