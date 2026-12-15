package com.localhub.maintenance.controller;

import com.localhub.common.ApiResponse;
import com.localhub.common.ResourceNotFoundException;
import com.localhub.maintenance.entity.MaintenanceRecord;
import com.localhub.maintenance.repository.MaintenanceRepository;
import com.localhub.property.entity.Property;
import com.localhub.property.repository.PropertyRepository;
import com.localhub.user.entity.User;
import com.localhub.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/maintenance")
public class MaintenanceController {

    private final MaintenanceRepository maintenanceRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;

    public MaintenanceController(
            MaintenanceRepository maintenanceRepository,
            PropertyRepository propertyRepository,
            UserRepository userRepository
    ) {
        this.maintenanceRepository = maintenanceRepository;
        this.propertyRepository = propertyRepository;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<MaintenanceRecord>> create(
            Authentication auth,
            @RequestBody Map<String, Object> body
    ) {
        Long propertyId = Long.valueOf(body.get("propertyId").toString());
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found"));
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        MaintenanceRecord record = new MaintenanceRecord();
        record.setProperty(property);
        record.setRequestedBy(user);
        record.setTitle(body.get("title").toString().trim());
        record.setDescription(body.get("description") != null ? body.get("description").toString() : null);
        record.setCost(body.get("cost") != null ? new BigDecimal(body.get("cost").toString()) : BigDecimal.ZERO);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Maintenance request created", maintenanceRepository.save(record)));
    }

    @GetMapping("/property/{propertyId}")
    public ApiResponse<List<MaintenanceRecord>> getByProperty(@PathVariable Long propertyId) {
        return ApiResponse.ok(
                "Maintenance records fetched",
                maintenanceRepository.findByPropertyIdOrderByCreatedAtDesc(propertyId)
        );
    }

    @PatchMapping("/{id}/status")
    public ApiResponse<MaintenanceRecord> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        MaintenanceRecord record = maintenanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Maintenance record not found"));
        record.setStatus(body.getOrDefault("status", "OPEN").trim().toUpperCase());
        return ApiResponse.ok("Maintenance status updated", maintenanceRepository.save(record));
    }
}

