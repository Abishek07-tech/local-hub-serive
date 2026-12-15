package com.localhub;

import tools.jackson.databind.ObjectMapper;
import com.localhub.auth.dto.RegisterRequest;
import com.localhub.service.entity.ServiceItem;
import com.localhub.service.repository.ServiceItemRepository;
import com.localhub.location.entity.Location;
import com.localhub.location.repository.LocationRepository;
import com.localhub.professional.dto.AvailabilitySlotDto;
import com.localhub.professional.dto.ProfessionalProfileRequest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ProfessionalWorkflowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ServiceItemRepository serviceItemRepository;

    @Autowired
    private LocationRepository locationRepository;

    @Test
    void registerProfessional_upsertProfile_andUpdateAvailability() throws Exception {
        String uniqueEmail = "pro-" + UUID.randomUUID() + "@localhub.test";
        String password = "Password123!";

        // 1. Register PROFESSIONAL
        RegisterRequest registerRequest = new RegisterRequest(
                uniqueEmail,
                password,
                "Alex Rivera",
                "555-0199",
                "PROFESSIONAL"
        );

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.email").value(uniqueEmail))
                .andExpect(jsonPath("$.data.roles[0]").value("PROFESSIONAL"));

        // Resolve existing service and location IDs (or create if DB is empty)
        List<Long> serviceIds = serviceItemRepository.findAll().stream()
                .map(ServiceItem::getId)
                .limit(1)
                .toList();
        List<Long> locationIds = locationRepository.findAll().stream()
                .map(Location::getId)
                .limit(1)
                .toList();

        // 2. Upsert professional profile with services and areas
        ProfessionalProfileRequest profileRequest = new ProfessionalProfileRequest(
                "Rivera Home Services",
                "Licensed plumbing and electrical specialist.",
                7,
                true,
                serviceIds,
                locationIds
        );

        mockMvc.perform(put("/api/v1/professionals/profile")
                        .with(httpBasic(uniqueEmail, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(profileRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.businessName").value("Rivera Home Services"))
                .andExpect(jsonPath("$.data.experienceYears").value(7))
                .andExpect(jsonPath("$.data.business").value(true))
                .andExpect(jsonPath("$.data.services", hasSize(serviceIds.size())))
                .andExpect(jsonPath("$.data.serviceAreas", hasSize(locationIds.size())));

        // 3. Update availability
        List<AvailabilitySlotDto> slots = List.of(
                new AvailabilitySlotDto("MONDAY", LocalTime.of(9, 0), LocalTime.of(17, 0), true),
                new AvailabilitySlotDto("TUESDAY", LocalTime.of(10, 0), LocalTime.of(16, 0), true)
        );

        mockMvc.perform(put("/api/v1/professionals/availability")
                        .with(httpBasic(uniqueEmail, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(slots)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.availabilitySlots", hasSize(2)))
                .andExpect(jsonPath("$.data.availabilitySlots[0].dayOfWeek").value("MONDAY"))
                .andExpect(jsonPath("$.data.availabilitySlots[0].available").value(true));

        // 4. Verify via GET /api/v1/professionals/me
        mockMvc.perform(get("/api/v1/professionals/me")
                        .with(httpBasic(uniqueEmail, password)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.businessName").value("Rivera Home Services"))
                .andExpect(jsonPath("$.data.availabilitySlots", hasSize(2)));
    }
}
