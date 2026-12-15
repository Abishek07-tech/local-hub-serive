package com.localhub.rental.service;

import com.localhub.audit.service.AuditService;
import com.localhub.common.ResourceNotFoundException;
import com.localhub.listing.entity.Listing;
import com.localhub.listing.repository.ListingRepository;
import com.localhub.rental.dto.RentalCostItemDto;
import com.localhub.rental.dto.RentalCostRequest;
import com.localhub.rental.dto.RentalCostResponse;
import com.localhub.rental.entity.RentalCostItem;
import com.localhub.rental.entity.RentalCostVersion;
import com.localhub.rental.repository.RentalCostVersionRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class RentalCostService {

    private final RentalCostVersionRepository costVersionRepository;
    private final ListingRepository listingRepository;
    private final AuditService auditService;

    public RentalCostService(
            RentalCostVersionRepository costVersionRepository,
            ListingRepository listingRepository,
            AuditService auditService
    ) {
        this.costVersionRepository = costVersionRepository;
        this.listingRepository = listingRepository;
        this.auditService = auditService;
    }

    @Transactional
    public RentalCostResponse createNewVersion(Long listingId, String ownerEmail, RentalCostRequest request) {
        Listing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found"));
        if (!listing.getProperty().getOwner().getEmail().equals(ownerEmail)) {
            throw new AccessDeniedException("You do not own this listing");
        }

        int nextVersion = 1;
        var currentOpt = costVersionRepository.findByListingIdAndCurrentTrue(listingId);
        if (currentOpt.isPresent()) {
            RentalCostVersion prev = currentOpt.get();
            prev.setCurrent(false);
            costVersionRepository.save(prev);
            nextVersion = prev.getVersionNumber() + 1;
        }

        BigDecimal maintenance = request.maintenance() != null ? request.maintenance() : BigDecimal.ZERO;
        BigDecimal deposit = request.deposit() != null ? request.deposit() : BigDecimal.ZERO;
        BigDecimal brokerage = request.brokerage() != null ? request.brokerage() : BigDecimal.ZERO;

        RentalCostVersion version = new RentalCostVersion();
        version.setListing(listing);
        version.setVersionNumber(nextVersion);
        version.setMonthlyRent(request.monthlyRent());
        version.setMaintenance(maintenance);
        version.setDeposit(deposit);
        version.setBrokerage(brokerage);
        version.setCurrent(true);

        if (request.customItems() != null) {
            for (RentalCostItemDto itemDto : request.customItems()) {
                String freq = itemDto.frequency().trim().toUpperCase();
                if (!"MONTHLY".equals(freq) && !"ONE_TIME".equals(freq)) {
                    throw new IllegalArgumentException("Frequency must be MONTHLY or ONE_TIME");
                }
                RentalCostItem item = new RentalCostItem();
                item.setCostVersion(version);
                item.setLabel(itemDto.label().trim());
                item.setAmount(itemDto.amount());
                item.setFrequency(freq);
                version.getCustomItems().add(item);
            }
        }

        // Keep listing's summary cost fields in sync
        listing.setMonthlyRent(request.monthlyRent());
        listing.setMaintenance(maintenance);
        listing.setDeposit(deposit);
        listing.setBrokerage(brokerage);
        listingRepository.save(listing);

        RentalCostVersion saved = costVersionRepository.save(version);
        auditService.log(ownerEmail, "RENTAL_COST_UPDATED", "LISTING", listingId, "version=" + nextVersion);
        return RentalCostResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public RentalCostResponse getCurrent(Long listingId) {
        return costVersionRepository.findByListingIdAndCurrentTrue(listingId)
                .map(RentalCostResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("No rental cost version found for listing"));
    }

    @Transactional(readOnly = true)
    public List<RentalCostResponse> getHistory(Long listingId) {
        return costVersionRepository.findByListingIdOrderByVersionNumberDesc(listingId)
                .stream()
                .map(RentalCostResponse::from)
                .toList();
    }
}

