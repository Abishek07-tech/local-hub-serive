package com.localhub.audit.controller;

import com.localhub.audit.entity.AuditLog;
import com.localhub.audit.service.AuditService;
import com.localhub.common.ApiResponse;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/audit")
@PreAuthorize("hasRole('ADMIN')")
public class AuditController {

    private final AuditService auditService;

    public AuditController(AuditService auditService) {
        this.auditService = auditService;
    }

    @GetMapping
    public ApiResponse<List<AuditLog>> getRecentLogs() {
        return ApiResponse.ok("Audit logs fetched", auditService.getRecentLogs());
    }
}

