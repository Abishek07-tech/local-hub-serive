package com.localhub.job.repository;

import com.localhub.job.entity.Job;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findByBookingCustomerEmailOrderByCreatedAtDesc(String email);
    List<Job> findByBookingProfessionalUserEmailOrderByCreatedAtDesc(String email);
}

