package com.localhub.job.service;

import com.localhub.common.ResourceNotFoundException;
import com.localhub.job.dto.JobResponse;
import com.localhub.job.entity.Job;
import com.localhub.job.entity.JobStatusHistory;
import com.localhub.job.repository.JobRepository;
import com.localhub.user.entity.User;
import com.localhub.user.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class JobService {

    private static final Map<String, Set<String>> ALLOWED_TRANSITIONS = Map.of(
            "SCHEDULED", Set.of("IN_PROGRESS", "WAITING_FOR_APPROVAL"),
            "IN_PROGRESS", Set.of("WAITING_FOR_APPROVAL", "COMPLETED"),
            "WAITING_FOR_APPROVAL", Set.of("IN_PROGRESS", "COMPLETED"),
            "COMPLETED", Set.of("CLOSED")
    );

    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public JobService(JobRepository jobRepository, UserRepository userRepository) {
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<JobResponse> getMyCustomerJobs(String customerEmail) {
        return jobRepository.findByBookingCustomerEmailOrderByCreatedAtDesc(customerEmail)
                .stream()
                .map(JobResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<JobResponse> getMyProfessionalJobs(String proEmail) {
        return jobRepository.findByBookingProfessionalUserEmailOrderByCreatedAtDesc(proEmail)
                .stream()
                .map(JobResponse::from)
                .toList();
    }

    @Transactional
    public JobResponse updateStatus(Long jobId, String actorEmail, String newStatus, String note) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        boolean isPro = job.getBooking().getProfessional().getUser().getEmail().equals(actorEmail);
        boolean isCustomer = job.getBooking().getCustomer().getEmail().equals(actorEmail);
        if (!isPro && !isCustomer) {
            throw new AccessDeniedException("You are not authorized to update this job");
        }

        String target = newStatus.trim().toUpperCase();
        Set<String> allowed = ALLOWED_TRANSITIONS.getOrDefault(job.getStatus(), Set.of());
        if (!allowed.contains(target)) {
            throw new IllegalArgumentException(
                    "Invalid job status transition from " + job.getStatus() + " to " + target
            );
        }

        User actor = userRepository.findByEmail(actorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        JobStatusHistory history = new JobStatusHistory();
        history.setJob(job);
        history.setFromStatus(job.getStatus());
        history.setToStatus(target);
        history.setChangedBy(actor);
        history.setNote(note);

        job.setStatus(target);
        if ("COMPLETED".equals(target)) {
            job.setCompletedAt(OffsetDateTime.now());
        }
        job.getStatusHistory().add(history);

        return JobResponse.from(jobRepository.save(job));
    }
}

