package com.localhub.quotation.repository;

import com.localhub.quotation.entity.Quotation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuotationRepository extends JpaRepository<Quotation, Long> {
    List<Quotation> findByBookingIdOrderByVersionNumberDesc(Long bookingId);
    List<Quotation> findByBookingCustomerEmailOrderByCreatedAtDesc(String email);
    List<Quotation> findByBookingProfessionalUserEmailOrderByCreatedAtDesc(String email);
}

