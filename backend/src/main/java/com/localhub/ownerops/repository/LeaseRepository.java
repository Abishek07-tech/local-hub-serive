package com.localhub.ownerops.repository;

import com.localhub.ownerops.entity.Lease;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LeaseRepository extends JpaRepository<Lease, Long> {
    List<Lease> findByOwnerIdOrderByLeaseEndDateAsc(Long ownerId);
}
