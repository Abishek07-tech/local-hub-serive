package com.localhub.enquiry.repository;

import com.localhub.enquiry.entity.Enquiry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EnquiryRepository extends JpaRepository<Enquiry, Long> {
    List<Enquiry> findByCustomerEmailOrderByCreatedAtDesc(String email);
    List<Enquiry> findByListingPropertyOwnerEmailOrderByCreatedAtDesc(String email);
}

