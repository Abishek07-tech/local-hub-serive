package com.localhub;

import com.localhub.auth.dto.LoginRequest;
import com.localhub.auth.dto.RegisterRequest;
import com.localhub.enquiry.dto.EnquiryRequest;
import com.localhub.listing.dto.ListingRequest;
import com.localhub.location.entity.Location;
import com.localhub.location.repository.LocationRepository;
import com.localhub.property.dto.PropertyRequest;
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

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class CustomerWorkflowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private LocationRepository locationRepository;

    @Test
    void customerWorkflow_registerLoginSearchAndEnquiry() throws Exception {
        String suffix = String.valueOf(System.currentTimeMillis());
        String ownerEmail = "owner-" + suffix + "@test.local";
        String customerEmail = "customer-" + suffix + "@test.local";
        String password = "Password123!";

        Long locationId = locationRepository.findAll().stream()
                .findFirst()
                .map(Location::getId)
                .orElseThrow(() -> new IllegalStateException("No seeded location found"));

        // Seed an owner, property, and public listing so search & enquiry have a target
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new RegisterRequest(ownerEmail, password, "Test Owner", "9999999991", "OWNER"))))
                .andExpect(status().isCreated());

        MvcResult propResult = mockMvc.perform(post("/api/v1/properties")
                        .with(httpBasic(ownerEmail, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new PropertyRequest(
                                        locationId,
                                        "Test Apartment",
                                        "APARTMENT",
                                        2,
                                        "123 Main St",
                                        "Clean 2BHK"
                                ))))
                .andExpect(status().isCreated())
                .andReturn();
        Long propertyId = objectMapper.readTree(propResult.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        MvcResult listingResult = mockMvc.perform(post("/api/v1/listings")
                        .with(httpBasic(ownerEmail, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new ListingRequest(
                                        propertyId,
                                        new BigDecimal("25000.00"),
                                        new BigDecimal("2000.00"),
                                        new BigDecimal("50000.00"),
                                        new BigDecimal("0.00"),
                                        true
                                ))))
                .andExpect(status().isCreated())
                .andReturn();
        Long listingId = objectMapper.readTree(listingResult.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        // 1. Register CUSTOMER -> 201
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new RegisterRequest(customerEmail, password, "Test Customer", "9999999992", "CUSTOMER"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.email").value(customerEmail));

        // 2. Login CUSTOMER -> 200
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginRequest(customerEmail, password))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.email").value(customerEmail));

        // 3. Search public listings -> 200
        MvcResult searchResult = mockMvc.perform(get("/api/v1/listings"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").isArray())
                .andReturn();
        JsonNode listings = objectMapper.readTree(searchResult.getResponse().getContentAsString()).path("data");
        assertTrue(listings.size() > 0);

        // 4. Submit enquiry as CUSTOMER -> 201
        mockMvc.perform(post("/api/v1/enquiries")
                        .with(httpBasic(customerEmail, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new EnquiryRequest(listingId, "Interested in scheduling a visit."))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.listingId").value(listingId));
    }
}
