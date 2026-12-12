package com.localhub.enquiry.service;

import com.localhub.common.ResourceNotFoundException;
import com.localhub.enquiry.dto.EnquiryRequest;
import com.localhub.enquiry.dto.EnquiryResponse;
import com.localhub.enquiry.entity.Enquiry;
import com.localhub.enquiry.entity.EnquiryCostSnapshot;
import com.localhub.enquiry.repository.EnquiryRepository;
import com.localhub.listing.entity.Listing;
import com.localhub.listing.repository.ListingRepository;
import com.localhub.rental.dto.RentalCostResponse;
import com.localhub.rental.entity.RentalCostVersion;
import com.localhub.rental.repository.RentalCostVersionRepository;
import com.localhub.user.entity.User;
import com.localhub.user.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class EnquiryService {

    private final EnquiryRepository enquiryRepository;
    private final ListingRepository listingRepository;
    private final UserRepository userRepository;
    private final RentalCostVersionRepository costVersionRepository;

    public EnquiryService(
            EnquiryRepository enquiryRepository,
            ListingRepository listingRepository,
            UserRepository userRepository,
            RentalCostVersionRepository costVersionRepository
    ) {
        this.enquiryRepository = enquiryRepository;
        this.listingRepository = listingRepository;
        this.userRepository = userRepository;
        this.costVersionRepository = costVersionRepository;
    }

    @Transactional
    public EnquiryResponse submit(String customerEmail, EnquiryRequest request) {
        Listing listing = listingRepository.findById(request.listingId())
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found"));
        if (!"AVAILABLE".equals(listing.getStatus())) {
            throw new IllegalArgumentException("Listing is not currently available for enquiries");
        }

        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        Enquiry enquiry = new Enquiry();
        enquiry.setListing(listing);
        enquiry.setCustomer(customer);
        enquiry.setMessage(request.message().trim());
        enquiry.setStatus("PENDING");

        EnquiryCostSnapshot snapshot = new EnquiryCostSnapshot();
        snapshot.setEnquiry(enquiry);

        var currentVersionOpt = costVersionRepository.findByListingIdAndCurrentTrue(listing.getId());
        if (currentVersionOpt.isPresent()) {
            RentalCostVersion v = currentVersionOpt.get();
            RentalCostResponse calc = RentalCostResponse.from(v);
            snapshot.setCostVersion(v);
            snapshot.setMonthlyRent(v.getMonthlyRent());
            snapshot.setMaintenance(v.getMaintenance());
            snapshot.setDeposit(v.getDeposit());
            snapshot.setBrokerage(v.getBrokerage());
            snapshot.setEstimatedMonthlyCost(calc.estimatedMonthlyCost());
            snapshot.setInitialPayment(calc.initialPayment());
        } else {
            BigDecimal monthly = listing.getMonthlyRent().add(listing.getMaintenance());
            BigDecimal initial = monthly.add(listing.getDeposit()).add(listing.getBrokerage());
            snapshot.setMonthlyRent(listing.getMonthlyRent());
            snapshot.setMaintenance(listing.getMaintenance());
            snapshot.setDeposit(listing.getDeposit());
            snapshot.setBrokerage(listing.getBrokerage());
            snapshot.setEstimatedMonthlyCost(monthly);
            snapshot.setInitialPayment(initial);
        }

        enquiry.setCostSnapshot(snapshot);
        return EnquiryResponse.from(enquiryRepository.save(enquiry));
    }

    @Transactional(readOnly = true)
    public List<EnquiryResponse> getMyEnquiries(String customerEmail) {
        return enquiryRepository.findByCustomerEmailOrderByCreatedAtDesc(customerEmail)
                .stream()
                .map(EnquiryResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EnquiryResponse> getOwnerEnquiries(String ownerEmail) {
        return enquiryRepository.findByListingPropertyOwnerEmailOrderByCreatedAtDesc(ownerEmail)
                .stream()
                .map(EnquiryResponse::from)
                .toList();
    }

    @Transactional
    public EnquiryResponse reply(Long id, String ownerEmail, String replyText) {
        Enquiry enquiry = enquiryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enquiry not found"));
        if (!enquiry.getListing().getProperty().getOwner().getEmail().equals(ownerEmail)) {
            throw new AccessDeniedException("You do not own this listing");
        }
        enquiry.setOwnerReply(replyText.trim());
        enquiry.setStatus("RESPONDED");
        return EnquiryResponse.from(enquiryRepository.save(enquiry));
    }
}

