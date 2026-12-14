package com.localhub.job.controller;

import com.localhub.common.ApiResponse;
import com.localhub.job.dto.JobResponse;
import com.localhub.job.service.JobService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/jobs")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<List<JobResponse>> getMyCustomerJobs(Authentication auth) {
        return ApiResponse.ok("Customer jobs fetched", jobService.getMyCustomerJobs(auth.getName()));
    }

    @GetMapping("/professional")
    @PreAuthorize("hasRole('PROFESSIONAL')")
    public ApiResponse<List<JobResponse>> getMyProfessionalJobs(Authentication auth) {
        return ApiResponse.ok("Professional jobs fetched", jobService.getMyProfessionalJobs(auth.getName()));
    }

    @PatchMapping("/{id}/status")
    public ApiResponse<JobResponse> updateStatus(
            @PathVariable Long id,
            Authentication auth,
            @RequestBody Map<String, String> body
    ) {
        String status = body.getOrDefault("status", "");
        String note = body.get("note");
        return ApiResponse.ok("Job status updated", jobService.updateStatus(id, auth.getName(), status, note));
    }
}

