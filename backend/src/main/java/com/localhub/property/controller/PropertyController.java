package com.localhub.property.controller;

import com.localhub.common.ApiResponse;
import com.localhub.property.dto.PropertyRequest;
import com.localhub.property.dto.PropertyResponse;
import com.localhub.property.service.PropertyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/properties")
@PreAuthorize("hasRole('OWNER')")
public class PropertyController {

    private final PropertyService propertyService;

    public PropertyController(PropertyService propertyService) {
        this.propertyService = propertyService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<PropertyResponse>> create(
            Authentication auth,
            @Valid @RequestBody PropertyRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Property created", propertyService.create(auth.getName(), request)));
    }

    @GetMapping("/my")
    public ApiResponse<List<PropertyResponse>> getMyProperties(Authentication auth) {
        return ApiResponse.ok("Properties fetched", propertyService.getMyProperties(auth.getName()));
    }

    @GetMapping("/{id}")
    public ApiResponse<PropertyResponse> getById(@PathVariable Long id, Authentication auth) {
        return ApiResponse.ok("Property fetched", propertyService.getById(id, auth.getName()));
    }

    @PutMapping("/{id}")
    public ApiResponse<PropertyResponse> update(
            @PathVariable Long id,
            Authentication auth,
            @Valid @RequestBody PropertyRequest request
    ) {
        return ApiResponse.ok("Property updated", propertyService.update(id, auth.getName(), request));
    }
}

