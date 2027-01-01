package com.localhub.ownerops.controller;

import com.localhub.common.ApiResponse;
import com.localhub.ownerops.dto.*;
import com.localhub.ownerops.service.OwnerOpsService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/owner")
@PreAuthorize("hasRole('OWNER')")
public class OwnerOpsController {

    private final OwnerOpsService ownerOpsService;

    public OwnerOpsController(OwnerOpsService ownerOpsService) {
        this.ownerOpsService = ownerOpsService;
    }

    // ---- Leases ----

    @GetMapping("/leases")
    public ApiResponse<List<LeaseResponse>> getLeases(Authentication auth) {
        return ApiResponse.ok("Leases fetched", ownerOpsService.getMyLeases(auth.getName()));
    }

    @PostMapping("/leases")
    public ResponseEntity<ApiResponse<LeaseResponse>> createLease(
            Authentication auth,
            @Valid @RequestBody LeaseRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Lease created", ownerOpsService.createLease(auth.getName(), request)));
    }

    @PatchMapping("/leases/{id}/status")
    public ApiResponse<LeaseResponse> updateLeaseStatus(
            @PathVariable Long id,
            Authentication auth,
            @RequestBody Map<String, String> body
    ) {
        return ApiResponse.ok(
                "Lease status updated",
                ownerOpsService.updateLeaseStatus(id, auth.getName(), body.getOrDefault("status", ""))
        );
    }

    // ---- Rent Payments ----

    @GetMapping("/payments")
    public ApiResponse<List<RentPaymentResponse>> getPayments(Authentication auth) {
        return ApiResponse.ok("Payments fetched", ownerOpsService.getMyPayments(auth.getName()));
    }

    @PostMapping("/payments")
    public ResponseEntity<ApiResponse<RentPaymentResponse>> createPayment(
            Authentication auth,
            @Valid @RequestBody RentPaymentRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Payment recorded", ownerOpsService.createPayment(auth.getName(), request)));
    }

    @PatchMapping("/payments/{id}")
    public ApiResponse<RentPaymentResponse> setPaymentPaid(
            @PathVariable Long id,
            Authentication auth,
            @RequestBody Map<String, Boolean> body
    ) {
        boolean paid = Boolean.TRUE.equals(body.get("paid"));
        return ApiResponse.ok(
                "Payment updated",
                ownerOpsService.setPaymentPaid(id, auth.getName(), paid)
        );
    }

    // ---- Owner Notes ----

    @GetMapping("/notes")
    public ApiResponse<List<OwnerNoteResponse>> getNotes(Authentication auth) {
        return ApiResponse.ok("Notes fetched", ownerOpsService.getMyNotes(auth.getName()));
    }

    @PostMapping("/notes")
    public ResponseEntity<ApiResponse<OwnerNoteResponse>> createNote(
            Authentication auth,
            @Valid @RequestBody OwnerNoteRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Note saved", ownerOpsService.createNote(auth.getName(), request)));
    }

    @DeleteMapping("/notes/{id}")
    public ApiResponse<Void> deleteNote(@PathVariable Long id, Authentication auth) {
        ownerOpsService.deleteNote(id, auth.getName());
        return ApiResponse.ok("Note deleted", null);
    }
}
