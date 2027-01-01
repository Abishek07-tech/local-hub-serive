package com.localhub;

import com.localhub.auth.dto.RegisterRequest;
import com.localhub.ownerops.dto.LeaseRequest;
import com.localhub.ownerops.dto.OwnerNoteRequest;
import com.localhub.ownerops.dto.RentPaymentRequest;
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
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class OwnerOpsWorkflowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void ownerOpsWorkflow_leasesPaymentsNotesAndAccessControl() throws Exception {
        String suffix = String.valueOf(System.currentTimeMillis());
        String ownerEmail = "ops-owner-" + suffix + "@test.local";
        String customerEmail = "ops-customer-" + suffix + "@test.local";
        String password = "Password123!";

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new RegisterRequest(ownerEmail, password, "Ops Owner", "9777777771", "OWNER"))))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new RegisterRequest(customerEmail, password, "Ops Customer", "9777777772", "CUSTOMER"))))
                .andExpect(status().isCreated());

        // Customer cannot access owner operations
        mockMvc.perform(get("/api/v1/owner/leases")
                        .with(httpBasic(customerEmail, password)))
                .andExpect(status().isForbidden());

        // 1. Lease create -> list -> update status
        MvcResult leaseResult = mockMvc.perform(post("/api/v1/owner/leases")
                        .with(httpBasic(ownerEmail, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new LeaseRequest(
                                        "2BHK Flat in Peelamedu",
                                        "Karthik R",
                                        "karthik@example.com",
                                        "+91 98765 43210",
                                        LocalDate.now().minusMonths(2),
                                        LocalDate.now().plusMonths(9),
                                        new BigDecimal("14000.00"),
                                        new BigDecimal("50000.00")
                                ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("ACTIVE"))
                .andReturn();
        Long leaseId = objectMapper.readTree(leaseResult.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        mockMvc.perform(get("/api/v1/owner/leases")
                        .with(httpBasic(ownerEmail, password)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(leaseId));

        mockMvc.perform(patch("/api/v1/owner/leases/" + leaseId + "/status")
                        .with(httpBasic(ownerEmail, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "RENEWAL_DUE"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("RENEWAL_DUE"));

        // 2. Rent payment create -> mark paid -> list
        MvcResult paymentResult = mockMvc.perform(post("/api/v1/owner/payments")
                        .with(httpBasic(ownerEmail, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new RentPaymentRequest(
                                        leaseId,
                                        "Karthik R",
                                        "+91 98765 43210",
                                        "2BHK Flat in Peelamedu",
                                        "2027-01",
                                        new BigDecimal("14000.00"),
                                        false
                                ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.paid").value(false))
                .andReturn();
        Long paymentId = objectMapper.readTree(paymentResult.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        mockMvc.perform(patch("/api/v1/owner/payments/" + paymentId)
                        .with(httpBasic(ownerEmail, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("paid", true))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.paid").value(true));

        // 3. Owner note create -> list -> delete
        MvcResult noteResult = mockMvc.perform(post("/api/v1/owner/notes")
                        .with(httpBasic(ownerEmail, password))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new OwnerNoteRequest("Water Tank Schedule", "Clean every 6 months", "schedule.pdf", "application/pdf"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.title").value("Water Tank Schedule"))
                .andReturn();
        Long noteId = objectMapper.readTree(noteResult.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        mockMvc.perform(get("/api/v1/owner/notes")
                        .with(httpBasic(ownerEmail, password)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(noteId));

        mockMvc.perform(delete("/api/v1/owner/notes/" + noteId)
                        .with(httpBasic(ownerEmail, password)))
                .andExpect(status().isOk());
    }
}
