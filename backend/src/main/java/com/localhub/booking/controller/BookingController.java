package com.localhub.booking.controller;

import com.localhub.booking.dto.BookingRequest;
import com.localhub.booking.dto.BookingResponse;
import com.localhub.booking.service.BookingService;
import com.localhub.common.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<BookingResponse>> create(
            Authentication auth,
            @Valid @RequestBody BookingRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Booking requested", bookingService.create(auth.getName(), request)));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<List<BookingResponse>> getMyBookings(Authentication auth) {
        return ApiResponse.ok("Customer bookings fetched", bookingService.getMyBookings(auth.getName()));
    }

    @GetMapping("/professional")
    @PreAuthorize("hasRole('PROFESSIONAL')")
    public ApiResponse<List<BookingResponse>> getProfessionalBookings(Authentication auth) {
        return ApiResponse.ok("Professional bookings fetched", bookingService.getProfessionalBookings(auth.getName()));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('PROFESSIONAL')")
    public ApiResponse<BookingResponse> updateStatus(
            @PathVariable Long id,
            Authentication auth,
            @RequestBody Map<String, String> body
    ) {
        String status = body.getOrDefault("status", "");
        return ApiResponse.ok("Booking status updated", bookingService.updateStatus(id, auth.getName(), status));
    }
}

