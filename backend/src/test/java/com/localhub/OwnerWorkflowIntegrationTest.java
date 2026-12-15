package com.localhub;

import com.localhub.auth.dto.RegisterRequest;
import com.localhub.listing.dto.ListingRequest;
import com.localhub.location.entity.Location;
import com.localhub.location.repository.LocationRepository;
import com.localhub.property.dto.PropertyRequest;
import com.localhub.rental.dto.RentalCostItemDto;
import com.localhub.rental.dto.RentalCostRequest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class OwnerWorkflowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private LocationRepository locationRepository;

    @Test
    void ownerWorkflow_registerCreatePropertyPublishListingAndUpdateRentalCost() throws Exception {
        String email = "owner-" + System.currentTimeMillis() + "@localhub.test";
        String password = "Password123!";

        // 1. Register OWNER
        RegisterRequest registerRequest = new RegisterRequest(
                email,
                password,
                "Test Owner",
                "9876543210",
                "OWNER"
        );

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.email").value(email));

        // Ensure a Location exists
        Long locationId = locationRepository.findAll().stream()
                .findFirst()
                .map(Location::getId)
                .orElseGet(() -> {
                    Location loc = new Location();
                    loc.setCity("Bengaluru");
                    loc.setLocality("Indiranagar");
                    loc.setPincode("560038");
                    return locationRepository.save(loc).getId();
                });

        // 2. Create Property
        PropertyRequest propertyRequest = new PropertyRequest(
                locationId,
                "Sunny 2BHK Apartment",
                "APARTMENT",
                2,
                "100 Feet Road, Indiranagar",
                "Spacious 2BHK near metro"
        );

        MvcResult propertyResult = mockMvc.perform(post("/api/v1/properties")
                        .with(httpBasic(email, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(propertyRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.title").value("Sunny 2BHK Apartment"))
                .andReturn();

        JsonNode propertyJson = objectMapper.readTree(propertyResult.getResponse().getContentAsString());
        long propertyId = propertyJson.path("data").path("id").asLong();

        // 3. Create Listing (DRAFT) and Publish it
        ListingRequest listingRequest = new ListingRequest(
                propertyId,
                new BigDecimal("35000.00"),
                new BigDecimal("2500.00"),
                new BigDecimal("150000.00"),
                new BigDecimal("0.00"),
                false
        );

        MvcResult listingResult = mockMvc.perform(post("/api/v1/listings")
                        .with(httpBasic(email, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(listingRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andReturn();

        JsonNode listingJson = objectMapper.readTree(listingResult.getResponse().getContentAsString());
        long listingId = listingJson.path("data").path("id").asLong();

        mockMvc.perform(patch("/api/v1/listings/" + listingId + "/status")
                        .with(httpBasic(email, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "AVAILABLE"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("AVAILABLE"));

        // 4. Update Rental Cost Version
        RentalCostRequest rentalCostRequest = new RentalCostRequest(
                new BigDecimal("36000.00"),
                new BigDecimal("2500.00"),
                new BigDecimal("150000.00"),
                new BigDecimal("0.00"),
                List.of(new RentalCostItemDto("Parking", new BigDecimal("1500.00"), "MONTHLY"))
        );

        mockMvc.perform(post("/api/v1/rental-costs/listing/" + listingId)
                        .with(httpBasic(email, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(rentalCostRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.monthlyRent").value(36000.00));

        // 5. Verify current rental cost endpoint returns 200 OK
        mockMvc.perform(get("/api/v1/rental-costs/listing/" + listingId + "/current")
                        .with(httpBasic(email, password)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
}
