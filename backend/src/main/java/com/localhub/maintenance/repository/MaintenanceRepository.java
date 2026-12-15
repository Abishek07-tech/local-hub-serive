package com.localhub.maintenance.repository;

import com.localhub.maintenance.entity.MaintenanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MaintenanceRepository extends JpaRepository<MaintenanceRecord, Long> {
    List<MaintenanceRecord> findByPropertyIdOrderByCreatedAtDesc(Long propertyId);
}

