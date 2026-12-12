package com.localhub.enquiry.controller;

import com.localhub.common.ApiResponse;
import com.localhub.enquiry.dto.EnquiryRequest;
import com.localhub.enquiry.dto.EnquiryResponse;
import com.localhub.enquiry.service.EnquiryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/enquiries")
public class EnquiryController {

    private final EnquiryService enquiryService;

    public EnquiryController(EnquiryService enquiryService) {
        this.enquiryService = enquiryService;
    }

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<EnquiryResponse>> submit(
            Authentication auth,
            @Valid @RequestBody EnquiryRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Enquiry submitted", enquiryService.submit(auth.getName(), request)));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<List<EnquiryResponse>> getMyEnquiries(Authentication auth) {
        return ApiResponse.ok("Customer enquiries fetched", enquiryService.getMyEnquiries(auth.getName()));
    }

    @GetMapping("/owner")
    @PreAuthorize("hasRole('OWNER')")
    public ApiResponse<List<EnquiryResponse>> getOwnerEnquiries(Authentication auth) {
        return ApiResponse.ok("Owner enquiries fetched", enquiryService.getOwnerEnquiries(auth.getName()));
    }

    @PatchMapping("/{id}/reply")
    @PreAuthorize("hasRole('OWNER')")
    public ApiResponse<EnquiryResponse> reply(
            @PathVariable Long id,
            Authentication auth,
            @RequestBody Map<String, String> body
    ) {
        String replyText = body.getOrDefault("reply", "");
        return ApiResponse.ok("Reply sent", enquiryService.reply(id, auth.getName(), replyText));
    }
}

