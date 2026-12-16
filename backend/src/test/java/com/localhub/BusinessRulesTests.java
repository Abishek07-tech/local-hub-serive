package com.localhub;

import com.localhub.auth.dto.RegisterRequest;
import com.localhub.auth.service.AuthService;
import com.localhub.common.DuplicateResourceException;
import com.localhub.enquiry.dto.EnquiryRequest;
import com.localhub.enquiry.dto.EnquiryResponse;
import com.localhub.enquiry.service.EnquiryService;
import com.localhub.listing.dto.ListingRequest;
import com.localhub.listing.dto.ListingResponse;
import com.localhub.listing.service.ListingService;
import com.localhub.property.dto.PropertyRequest;
import com.localhub.property.dto.PropertyResponse;
import com.localhub.property.service.PropertyService;
import com.localhub.rental.dto.RentalCostRequest;
import com.localhub.rental.dto.RentalCostResponse;
import com.localhub.rental.service.RentalCostService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class BusinessRulesTests {

    @Autowired private AuthService authService;
    @Autowired private PropertyService propertyService;
    @Autowired private ListingService listingService;
    @Autowired private RentalCostService rentalCostService;
    @Autowired private EnquiryService enquiryService;

    @Test
    void adminSelfRegistrationIsBlocked() {
        RegisterRequest req = new RegisterRequest("hacker@test.com", "Password123", "Test", null, "ADMIN");
        assertThrows(IllegalArgumentException.class, () -> authService.register(req));
    }

    @Test
    void duplicateEmailRegistrationIsRejected() {
        RegisterRequest req = new RegisterRequest("dup@test.com", "Password123", "User One", null, "CUSTOMER");
        authService.register(req);
        assertThrows(DuplicateResourceException.class, () -> authService.register(req));
    }

    @Test
    void enquiryPreservesCostSnapshotAfterOwnerUpdatesRent() {
        authService.register(new RegisterRequest("owner_snap@test.com", "Password123", "Owner", null, "OWNER"));
        authService.register(new RegisterRequest("cust_snap@test.com", "Password123", "Customer", null, "CUSTOMER"));

        PropertyResponse prop = propertyService.create("owner_snap@test.com",
                new PropertyRequest(1L, "2BHK Peelamedu", "APARTMENT", 2, "14 Avinashi Rd", null));

        ListingResponse listing = listingService.create("owner_snap@test.com",
                new ListingRequest(prop.id(), new BigDecimal("12000"), new BigDecimal("1000"),
                        new BigDecimal("50000"), BigDecimal.ZERO, true));

        RentalCostResponse v1 = rentalCostService.createNewVersion(listing.id(), "owner_snap@test.com",
                new RentalCostRequest(new BigDecimal("12000"), new BigDecimal("1000"),
                        new BigDecimal("50000"), BigDecimal.ZERO, List.of()));
        assertEquals(1, v1.versionNumber());

        EnquiryResponse enquiry = enquiryService.submit("cust_snap@test.com",
                new EnquiryRequest(listing.id(), "Interested in visiting"));

        // Owner increases rent to 15000
        RentalCostResponse v2 = rentalCostService.createNewVersion(listing.id(), "owner_snap@test.com",
                new RentalCostRequest(new BigDecimal("15000"), new BigDecimal("1000"),
                        new BigDecimal("50000"), BigDecimal.ZERO, List.of()));
        assertEquals(2, v2.versionNumber());

        // Customer's enquiry still has the original 12000 snapshot
        EnquiryResponse fetched = enquiryService.getMyEnquiries("cust_snap@test.com").stream()
                .filter(e -> e.id().equals(enquiry.id()))
                .findFirst()
                .orElseThrow();
        assertEquals(0, new BigDecimal("12000").compareTo(fetched.snapshotMonthlyRent()));
    }
}

