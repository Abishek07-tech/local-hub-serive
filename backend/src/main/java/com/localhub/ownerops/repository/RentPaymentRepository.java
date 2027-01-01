package com.localhub.ownerops.repository;

import com.localhub.ownerops.entity.RentPayment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RentPaymentRepository extends JpaRepository<RentPayment, Long> {
    List<RentPayment> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);
}
