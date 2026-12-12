package com.localhub.rental.controller;

import com.localhub.common.ApiResponse;
import com.localhub.rental.dto.RentalCostRequest;
import com.localhub.rental.dto.RentalCostResponse;
import com.localhub.rental.service.RentalCostService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/rental-costs")
public class RentalCostController {

    private final RentalCostService rentalCostService;

    public RentalCostController(RentalCostService rentalCostService) {
        this.rentalCostService = rentalCostService;
    }

    @PostMapping("/listing/{listingId}")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<ApiResponse<RentalCostResponse>> createVersion(
            @PathVariable Long listingId,
            Authentication auth,
            @Valid @RequestBody RentalCostRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(
                        "Rental cost version created",
                        rentalCostService.createNewVersion(listingId, auth.getName(), request)
                ));
    }

    @GetMapping("/listing/{listingId}/current")
    public ApiResponse<RentalCostResponse> getCurrent(@PathVariable Long listingId) {
        return ApiResponse.ok("Current rental cost fetched", rentalCostService.getCurrent(listingId));
    }

    @GetMapping("/listing/{listingId}/history")
    public ApiResponse<List<RentalCostResponse>> getHistory(@PathVariable Long listingId) {
        return ApiResponse.ok("Rental cost history fetched", rentalCostService.getHistory(listingId));
    }
}

