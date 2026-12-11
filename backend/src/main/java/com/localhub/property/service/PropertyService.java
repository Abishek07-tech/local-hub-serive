package com.localhub.property.service;

import com.localhub.common.ResourceNotFoundException;
import com.localhub.location.entity.Location;
import com.localhub.location.repository.LocationRepository;
import com.localhub.property.dto.PropertyRequest;
import com.localhub.property.dto.PropertyResponse;
import com.localhub.property.entity.Property;
import com.localhub.property.repository.PropertyRepository;
import com.localhub.user.entity.User;
import com.localhub.user.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final LocationRepository locationRepository;

    public PropertyService(
            PropertyRepository propertyRepository,
            UserRepository userRepository,
            LocationRepository locationRepository
    ) {
        this.propertyRepository = propertyRepository;
        this.userRepository = userRepository;
        this.locationRepository = locationRepository;
    }

    @Transactional
    public PropertyResponse create(String ownerEmail, PropertyRequest request) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found"));
        Location location = locationRepository.findById(request.locationId())
                .orElseThrow(() -> new ResourceNotFoundException("Location not found"));

        Property property = new Property();
        property.setOwner(owner);
        property.setLocation(location);
        property.setTitle(request.title().trim());
        property.setPropertyType(request.propertyType().trim().toUpperCase());
        property.setBedrooms(request.bedrooms());
        property.setAddressLine(request.addressLine().trim());
        property.setDescription(request.description());

        return PropertyResponse.from(propertyRepository.save(property));
    }

    @Transactional(readOnly = true)
    public List<PropertyResponse> getMyProperties(String ownerEmail) {
        return propertyRepository.findByOwnerEmailOrderByCreatedAtDesc(ownerEmail)
                .stream()
                .map(PropertyResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public PropertyResponse getById(Long id, String ownerEmail) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found"));
        if (!property.getOwner().getEmail().equals(ownerEmail)) {
            throw new AccessDeniedException("You do not own this property");
        }
        return PropertyResponse.from(property);
    }

    @Transactional
    public PropertyResponse update(Long id, String ownerEmail, PropertyRequest request) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found"));
        if (!property.getOwner().getEmail().equals(ownerEmail)) {
            throw new AccessDeniedException("You do not own this property");
        }
        Location location = locationRepository.findById(request.locationId())
                .orElseThrow(() -> new ResourceNotFoundException("Location not found"));

        property.setLocation(location);
        property.setTitle(request.title().trim());
        property.setPropertyType(request.propertyType().trim().toUpperCase());
        property.setBedrooms(request.bedrooms());
        property.setAddressLine(request.addressLine().trim());
        property.setDescription(request.description());

        return PropertyResponse.from(propertyRepository.save(property));
    }
}

