package com.localhub.listing.service;

import com.localhub.audit.service.AuditService;
import com.localhub.common.ResourceNotFoundException;
import com.localhub.listing.dto.ListingRequest;
import com.localhub.listing.dto.ListingResponse;
import com.localhub.listing.entity.Listing;
import com.localhub.listing.repository.ListingRepository;
import com.localhub.property.entity.Property;
import com.localhub.property.repository.PropertyRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Set;

@Service
public class ListingService {

    private static final Set<String> VALID_STATUSES = Set.of("DRAFT", "AVAILABLE", "RENTED", "UNAVAILABLE");

    private final ListingRepository listingRepository;
    private final PropertyRepository propertyRepository;
    private final AuditService auditService;

    public ListingService(
            ListingRepository listingRepository,
            PropertyRepository propertyRepository,
            AuditService auditService
    ) {
        this.listingRepository = listingRepository;
        this.propertyRepository = propertyRepository;
        this.auditService = auditService;
    }

    @Transactional
    public ListingResponse create(String ownerEmail, ListingRequest request) {
        Property property = propertyRepository.findById(request.propertyId())
                .orElseThrow(() -> new ResourceNotFoundException("Property not found"));
        if (!property.getOwner().getEmail().equals(ownerEmail)) {
            throw new AccessDeniedException("You do not own this property");
        }

        Listing listing = new Listing();
        listing.setProperty(property);
        listing.setMonthlyRent(request.monthlyRent());
        listing.setMaintenance(request.maintenance() != null ? request.maintenance() : BigDecimal.ZERO);
        listing.setDeposit(request.deposit() != null ? request.deposit() : BigDecimal.ZERO);
        listing.setBrokerage(request.brokerage() != null ? request.brokerage() : BigDecimal.ZERO);

        if (request.publishNow()) {
            OffsetDateTime now = OffsetDateTime.now();
            listing.setStatus("AVAILABLE");
            listing.setPublishedAt(now);
            listing.setLastConfirmedAt(now);
        } else {
            listing.setStatus("DRAFT");
        }

        Listing saved = listingRepository.save(listing);
        auditService.log(ownerEmail, "LISTING_CREATED", "LISTING", saved.getId(), "status=" + saved.getStatus());
        return ListingResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<ListingResponse> searchPublic(Long locationId, BigDecimal maxRent, Integer bedrooms, String propertyType) {
        String normalizedType = (propertyType == null || propertyType.isBlank()) ? null : propertyType.trim().toUpperCase();
        return listingRepository.searchAvailable(locationId, maxRent, bedrooms, normalizedType)
                .stream()
                .map(ListingResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ListingResponse getPublicById(Long id) {
        Listing listing = listingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found"));
        return ListingResponse.from(listing);
    }

    @Transactional(readOnly = true)
    public List<ListingResponse> getMyListings(String ownerEmail) {
        return listingRepository.findByPropertyOwnerEmailOrderByCreatedAtDesc(ownerEmail)
                .stream()
                .map(ListingResponse::from)
                .toList();
    }

    @Transactional
    public ListingResponse updateStatus(Long id, String ownerEmail, String newStatus) {
        Listing listing = listingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found"));
        if (!listing.getProperty().getOwner().getEmail().equals(ownerEmail)) {
            throw new AccessDeniedException("You do not own this listing");
        }

        String normalized = newStatus.trim().toUpperCase();
        if (!VALID_STATUSES.contains(normalized)) {
            throw new IllegalArgumentException("Invalid listing status: " + newStatus);
        }

        listing.setStatus(normalized);
        if ("AVAILABLE".equals(normalized)) {
            OffsetDateTime now = OffsetDateTime.now();
            if (listing.getPublishedAt() == null) {
                listing.setPublishedAt(now);
            }
            listing.setLastConfirmedAt(now);
        }

        Listing saved = listingRepository.save(listing);
        auditService.log(ownerEmail, "LISTING_STATUS_CHANGED", "LISTING", saved.getId(), "status=" + normalized);
        return ListingResponse.from(saved);
    }
}

