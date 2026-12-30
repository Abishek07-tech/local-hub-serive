package com.localhub;

import com.localhub.auth.dto.RegisterRequest;
import com.localhub.engagement.dto.ChecklistToggleRequest;
import com.localhub.engagement.dto.PropertyVisitRequest;
import com.localhub.engagement.dto.SavedAlertRequest;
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
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class EngagementWorkflowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private LocationRepository locationRepository;

    @Test
    void engagementWorkflow_shortlistsVisitsAlertsAndChecklist() throws Exception {
        String suffix = String.valueOf(System.currentTimeMillis());
        String ownerEmail = "eng-owner-" + suffix + "@test.local";
        String customerEmail = "eng-customer-" + suffix + "@test.local";
        String password = "Password123!";

        Long locationId = locationRepository.findAll().stream()
                .findFirst()
                .map(Location::getId)
                .orElseThrow(() -> new IllegalStateException("No seeded location found"));

        // Register owner & customer
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new RegisterRequest(ownerEmail, password, "Eng Owner", "9888888881", "OWNER"))))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new RegisterRequest(customerEmail, password, "Eng Customer", "9888888882", "CUSTOMER"))))
                .andExpect(status().isCreated());

        // Owner creates property & published listing
        MvcResult propResult = mockMvc.perform(post("/api/v1/properties")
                        .with(httpBasic(ownerEmail, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new PropertyRequest(locationId, "RS Puram 2BHK", "APARTMENT", 2, "45 DB Road", "Near park"))))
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
                                        new BigDecimal("18000.00"),
                                        new BigDecimal("1500.00"),
                                        new BigDecimal("50000.00"),
                                        BigDecimal.ZERO,
                                        true
                                ))))
                .andExpect(status().isCreated())
                .andReturn();
        Long listingId = objectMapper.readTree(listingResult.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        // 1. Shortlist add -> list -> remove
        mockMvc.perform(post("/api/v1/engagement/shortlists/" + listingId)
                        .with(httpBasic(customerEmail, password)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.listingId").value(listingId));

        mockMvc.perform(get("/api/v1/engagement/shortlists")
                        .with(httpBasic(customerEmail, password)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].listingId").value(listingId));

        mockMvc.perform(delete("/api/v1/engagement/shortlists/" + listingId)
                        .with(httpBasic(customerEmail, password)))
                .andExpect(status().isOk());

        // 2. Property visit create -> customer cannot CONFIRM (403) -> owner confirms (200) -> customer cancels (200)
        MvcResult visitResult = mockMvc.perform(post("/api/v1/engagement/visits")
                        .with(httpBasic(customerEmail, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new PropertyVisitRequest(
                                        listingId,
                                        "PHYSICAL",
                                        LocalDate.now().plusDays(2),
                                        "10:00 AM - 11:00 AM",
                                        "Would like to check parking"
                                ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("PENDING"))
                .andReturn();
        Long visitId = objectMapper.readTree(visitResult.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        mockMvc.perform(patch("/api/v1/engagement/visits/" + visitId + "/status")
                        .with(httpBasic(customerEmail, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "CONFIRMED"))))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/v1/engagement/visits/" + visitId + "/status")
                        .with(httpBasic(ownerEmail, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "CONFIRMED"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("CONFIRMED"));

        mockMvc.perform(patch("/api/v1/engagement/visits/" + visitId + "/status")
                        .with(httpBasic(customerEmail, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "CANCELLED"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("CANCELLED"));

        // 3. Saved alert create -> list -> delete
        MvcResult alertResult = mockMvc.perform(post("/api/v1/engagement/alerts")
                        .with(httpBasic(customerEmail, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new SavedAlertRequest("RS Puram", "RENT", 2, "Semi-Furnished", new BigDecimal("20000"), "Family"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.locality").value("RS Puram"))
                .andReturn();
        Long alertId = objectMapper.readTree(alertResult.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        mockMvc.perform(get("/api/v1/engagement/alerts")
                        .with(httpBasic(customerEmail, password)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(alertId));

        mockMvc.perform(delete("/api/v1/engagement/alerts/" + alertId)
                        .with(httpBasic(customerEmail, password)))
                .andExpect(status().isOk());

        // 4. Move-in checklist toggle -> list
        mockMvc.perform(put("/api/v1/engagement/checklist")
                        .with(httpBasic(customerEmail, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new ChecklistToggleRequest("id-proof", true))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.itemKey").value("id-proof"))
                .andExpect(jsonPath("$.data.completed").value(true));

        mockMvc.perform(get("/api/v1/engagement/checklist")
                        .with(httpBasic(customerEmail, password)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].itemKey").value("id-proof"))
                .andExpect(jsonPath("$.data[0].completed").value(true));
    }
}
