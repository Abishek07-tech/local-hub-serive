package com.localhub.dispute.controller;

import com.localhub.audit.service.AuditService;
import com.localhub.common.ApiResponse;
import com.localhub.common.ResourceNotFoundException;
import com.localhub.dispute.entity.Dispute;
import com.localhub.dispute.repository.DisputeRepository;
import com.localhub.job.entity.Job;
import com.localhub.job.repository.JobRepository;
import com.localhub.user.entity.User;
import com.localhub.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/disputes")
public class DisputeController {

    private final DisputeRepository disputeRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final AuditService auditService;

    public DisputeController(
            DisputeRepository disputeRepository,
            JobRepository jobRepository,
            UserRepository userRepository,
            AuditService auditService
    ) {
        this.disputeRepository = disputeRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.auditService = auditService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Dispute>> submit(
            Authentication auth,
            @RequestBody Map<String, Object> body
    ) {
        Long jobId = Long.valueOf(body.get("jobId").toString());
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String callerEmail = auth.getName();
        String customerEmail = job.getBooking().getCustomer().getEmail();
        String professionalEmail = job.getBooking().getProfessional().getUser().getEmail();
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        if (!isAdmin && !callerEmail.equals(customerEmail) && !callerEmail.equals(professionalEmail)) {
            throw new AccessDeniedException("You are not authorized to raise a dispute for this job");
        }

        Dispute dispute = new Dispute();
        dispute.setJob(job);
        dispute.setRaisedBy(user);
        dispute.setReason(body.get("reason").toString().trim());
        dispute.setEvidenceNotes(body.get("evidenceNotes") != null ? body.get("evidenceNotes").toString() : null);

        Dispute saved = disputeRepository.save(dispute);
        auditService.log(auth.getName(), "DISPUTE_SUBMITTED", "DISPUTE", saved.getId(), saved.getReason());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Dispute submitted", saved));
    }

    @GetMapping("/my")
    public ApiResponse<List<Dispute>> getMyDisputes(Authentication auth) {
        return ApiResponse.ok("Disputes fetched", disputeRepository.findByRaisedByEmailOrderByCreatedAtDesc(auth.getName()));
    }

    @PatchMapping("/{id}/resolve")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Dispute> resolve(
            @PathVariable Long id,
            Authentication auth,
            @RequestBody Map<String, String> body
    ) {
        Dispute dispute = disputeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dispute not found"));
        User admin = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found"));

        String status = body.getOrDefault("status", "RESOLVED").trim().toUpperCase();
        dispute.setStatus(status);
        dispute.setResolutionNotes(body.get("resolutionNotes"));
        dispute.setResolvedBy(admin);

        Dispute saved = disputeRepository.save(dispute);
        auditService.log(auth.getName(), "DISPUTE_" + status, "DISPUTE", saved.getId(), saved.getResolutionNotes());
        return ApiResponse.ok("Dispute updated", saved);
    }
}

