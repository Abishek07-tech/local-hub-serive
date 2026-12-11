package com.localhub.location.controller;

import com.localhub.common.ApiResponse;
import com.localhub.location.entity.Location;
import com.localhub.location.repository.LocationRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/locations")
public class LocationController {

    private final LocationRepository locationRepository;

    public LocationController(LocationRepository locationRepository) {
        this.locationRepository = locationRepository;
    }

    @GetMapping
    public ApiResponse<List<Location>> getAllLocations() {
        return ApiResponse.ok("Locations fetched", locationRepository.findAllByOrderByLocalityAsc());
    }
}

