package com.localhub.review.controller;

import com.localhub.common.ApiResponse;
import com.localhub.review.dto.ReviewRequest;
import com.localhub.review.dto.ReviewResponse;
import com.localhub.review.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<ReviewResponse>> create(
            Authentication auth,
            @Valid @RequestBody ReviewRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Review submitted", reviewService.create(auth.getName(), request)));
    }

    @GetMapping("/professional/{professionalId}")
    public ApiResponse<List<ReviewResponse>> getForProfessional(@PathVariable Long professionalId) {
        return ApiResponse.ok("Reviews fetched", reviewService.getForProfessional(professionalId));
    }
}

