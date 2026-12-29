package com.localhub.engagement.service;

import com.localhub.common.ResourceNotFoundException;
import com.localhub.engagement.dto.*;
import com.localhub.engagement.entity.*;
import com.localhub.engagement.repository.*;
import com.localhub.listing.entity.Listing;
import com.localhub.listing.repository.ListingRepository;
import com.localhub.user.entity.User;
import com.localhub.user.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
public class EngagementService {

    private static final Set<String> VALID_VISIT_TYPES = Set.of("PHYSICAL", "VIDEO");
    private static final Set<String> VALID_VISIT_STATUSES = Set.of("PENDING", "CONFIRMED", "CANCELLED", "COMPLETED");

    private final ShortlistRepository shortlistRepository;
    private final PropertyVisitRepository visitRepository;
    private final SavedAlertRepository alertRepository;
    private final MoveInChecklistRepository checklistRepository;
    private final ListingRepository listingRepository;
    private final UserRepository userRepository;

    public EngagementService(
            ShortlistRepository shortlistRepository,
            PropertyVisitRepository visitRepository,
            SavedAlertRepository alertRepository,
            MoveInChecklistRepository checklistRepository,
            ListingRepository listingRepository,
            UserRepository userRepository
    ) {
        this.shortlistRepository = shortlistRepository;
        this.visitRepository = visitRepository;
        this.alertRepository = alertRepository;
        this.checklistRepository = checklistRepository;
        this.listingRepository = listingRepository;
        this.userRepository = userRepository;
    }

    private User requireUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    // ---- Shortlists ----

    @Transactional(readOnly = true)
    public List<ShortlistResponse> getMyShortlists(String email) {
        User user = requireUser(email);
        return shortlistRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::toShortlistResponse)
                .toList();
    }

    @Transactional
    public ShortlistResponse addShortlist(String email, Long listingId) {
        User user = requireUser(email);
        var existing = shortlistRepository.findByUserIdAndListingId(user.getId(), listingId);
        if (existing.isPresent()) {
            return toShortlistResponse(existing.get());
        }
        Listing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found"));
        Shortlist shortlist = new Shortlist();
        shortlist.setUser(user);
        shortlist.setListing(listing);
        return toShortlistResponse(shortlistRepository.save(shortlist));
    }

    @Transactional
    public void removeShortlist(String email, Long listingId) {
        User user = requireUser(email);
        shortlistRepository.findByUserIdAndListingId(user.getId(), listingId)
                .ifPresent(shortlistRepository::delete);
    }

    private ShortlistResponse toShortlistResponse(Shortlist s) {
        Listing l = s.getListing();
        return new ShortlistResponse(
                s.getId(),
                l.getId(),
                l.getProperty().getTitle(),
                l.getProperty().getLocation().getLocality(),
                l.getProperty().getBedrooms(),
                l.getMonthlyRent(),
                l.getDeposit(),
                l.getMaintenance(),
                l.getStatus(),
                s.getCreatedAt()
        );
    }

    // ---- Property Visits ----

    @Transactional(readOnly = true)
    public List<PropertyVisitResponse> getMyVisits(String email) {
        User user = requireUser(email);
        return visitRepository.findByCustomerIdOrderByVisitDateAsc(user.getId())
                .stream()
                .map(this::toVisitResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PropertyVisitResponse> getOwnerVisits(String email) {
        User owner = requireUser(email);
        return visitRepository.findByListingPropertyOwnerIdOrderByVisitDateAsc(owner.getId())
                .stream()
                .map(this::toVisitResponse)
                .toList();
    }

    @Transactional
    public PropertyVisitResponse createVisit(String email, PropertyVisitRequest request) {
        User customer = requireUser(email);
        String type = request.visitType().toUpperCase();
        if (!VALID_VISIT_TYPES.contains(type)) {
            throw new IllegalArgumentException("Visit type must be PHYSICAL or VIDEO");
        }
        Listing listing = listingRepository.findById(request.listingId())
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found"));

        PropertyVisit visit = new PropertyVisit();
        visit.setListing(listing);
        visit.setCustomer(customer);
        visit.setVisitType(type);
        visit.setVisitDate(request.visitDate());
        visit.setTimeSlot(request.timeSlot());
        visit.setNotes(request.notes());
        visit.setStatus("PENDING");
        return toVisitResponse(visitRepository.save(visit));
    }

    @Transactional
    public PropertyVisitResponse updateVisitStatus(Long visitId, String email, String rawStatus) {
        User user = requireUser(email);
        PropertyVisit visit = visitRepository.findById(visitId)
                .orElseThrow(() -> new ResourceNotFoundException("Visit not found"));

        String status = rawStatus.toUpperCase();
        if (!VALID_VISIT_STATUSES.contains(status)) {
            throw new IllegalArgumentException("Invalid visit status: " + rawStatus);
        }

        boolean isCustomer = visit.getCustomer().getId().equals(user.getId());
        boolean isOwner = visit.getListing().getProperty().getOwner().getId().equals(user.getId());
        if (!isCustomer && !isOwner) {
            throw new AccessDeniedException("Not authorized to update this visit");
        }
        if (isCustomer && !isOwner && !"CANCELLED".equals(status)) {
            throw new AccessDeniedException("Customers may only cancel their visits");
        }

        visit.setStatus(status);
        return toVisitResponse(visitRepository.save(visit));
    }

    private PropertyVisitResponse toVisitResponse(PropertyVisit v) {
        Listing l = v.getListing();
        return new PropertyVisitResponse(
                v.getId(),
                l.getId(),
                l.getProperty().getTitle(),
                l.getProperty().getLocation().getLocality(),
                l.getProperty().getAddressLine(),
                v.getVisitType(),
                v.getVisitDate(),
                v.getTimeSlot(),
                v.getStatus(),
                v.getNotes(),
                v.getCreatedAt()
        );
    }

    // ---- Saved Alerts ----

    @Transactional(readOnly = true)
    public List<SavedAlertResponse> getMyAlerts(String email) {
        User user = requireUser(email);
        return alertRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::toAlertResponse)
                .toList();
    }

    @Transactional
    public SavedAlertResponse createAlert(String email, SavedAlertRequest request) {
        User user = requireUser(email);
        SavedAlert alert = new SavedAlert();
        alert.setUser(user);
        alert.setLocality(request.locality());
        alert.setPurpose(request.purpose());
        alert.setBedrooms(request.bedrooms());
        alert.setFurnishing(request.furnishing());
        alert.setMaxRent(request.maxRent());
        alert.setTenantType(request.tenantType());
        alert.setActive(true);
        return toAlertResponse(alertRepository.save(alert));
    }

    @Transactional
    public void deleteAlert(String email, Long alertId) {
        User user = requireUser(email);
        SavedAlert alert = alertRepository.findById(alertId)
                .orElseThrow(() -> new ResourceNotFoundException("Saved alert not found"));
        if (!alert.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Not authorized to delete this alert");
        }
        alertRepository.delete(alert);
    }

    private SavedAlertResponse toAlertResponse(SavedAlert a) {
        return new SavedAlertResponse(
                a.getId(),
                a.getLocality(),
                a.getPurpose(),
                a.getBedrooms(),
                a.getFurnishing(),
                a.getMaxRent(),
                a.getTenantType(),
                a.isActive(),
                a.getCreatedAt()
        );
    }

    // ---- Move-In Checklist ----

    @Transactional(readOnly = true)
    public List<ChecklistItemResponse> getMyChecklist(String email) {
        User user = requireUser(email);
        return checklistRepository.findByUserIdOrderByItemKeyAsc(user.getId())
                .stream()
                .map(i -> new ChecklistItemResponse(i.getId(), i.getItemKey(), i.isCompleted(), i.getUpdatedAt()))
                .toList();
    }

    @Transactional
    public ChecklistItemResponse toggleChecklistItem(String email, ChecklistToggleRequest request) {
        User user = requireUser(email);
        MoveInChecklistItem item = checklistRepository.findByUserIdAndItemKey(user.getId(), request.itemKey())
                .orElseGet(() -> {
                    MoveInChecklistItem created = new MoveInChecklistItem();
                    created.setUser(user);
                    created.setItemKey(request.itemKey());
                    return created;
                });
        item.setCompleted(request.completed());
        MoveInChecklistItem saved = checklistRepository.save(item);
        return new ChecklistItemResponse(saved.getId(), saved.getItemKey(), saved.isCompleted(), saved.getUpdatedAt());
    }
}
