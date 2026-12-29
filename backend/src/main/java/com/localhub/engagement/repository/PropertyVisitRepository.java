package com.localhub.engagement.repository;

import com.localhub.engagement.entity.PropertyVisit;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PropertyVisitRepository extends JpaRepository<PropertyVisit, Long> {
    List<PropertyVisit> findByCustomerIdOrderByVisitDateAsc(Long customerId);
    List<PropertyVisit> findByListingPropertyOwnerIdOrderByVisitDateAsc(Long ownerId);
}
