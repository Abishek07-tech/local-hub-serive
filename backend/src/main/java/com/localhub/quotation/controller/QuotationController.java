package com.localhub.quotation.controller;

import com.localhub.common.ApiResponse;
import com.localhub.quotation.dto.QuotationRequest;
import com.localhub.quotation.dto.QuotationResponse;
import com.localhub.quotation.service.QuotationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/quotes")
public class QuotationController {

    private final QuotationService quotationService;

    public QuotationController(QuotationService quotationService) {
        this.quotationService = quotationService;
    }

    @PostMapping
    @PreAuthorize("hasRole('PROFESSIONAL')")
    public ResponseEntity<ApiResponse<QuotationResponse>> create(
            Authentication auth,
            @Valid @RequestBody QuotationRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Quotation created", quotationService.create(auth.getName(), request)));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<List<QuotationResponse>> getMyCustomerQuotes(Authentication auth) {
        return ApiResponse.ok("Customer quotations fetched", quotationService.getMyCustomerQuotes(auth.getName()));
    }

    @GetMapping("/professional")
    @PreAuthorize("hasRole('PROFESSIONAL')")
    public ApiResponse<List<QuotationResponse>> getMyProfessionalQuotes(Authentication auth) {
        return ApiResponse.ok("Professional quotations fetched", quotationService.getMyProfessionalQuotes(auth.getName()));
    }

    @PostMapping("/{id}/accept")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<QuotationResponse> accept(@PathVariable Long id, Authentication auth) {
        return ApiResponse.ok("Quotation accepted and job created", quotationService.accept(id, auth.getName()));
    }

    @PostMapping("/{id}/reject")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<QuotationResponse> reject(@PathVariable Long id, Authentication auth) {
        return ApiResponse.ok("Quotation rejected", quotationService.reject(id, auth.getName()));
    }
}

