package com.localhub.document.repository;

import com.localhub.document.entity.DocumentRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DocumentRepository extends JpaRepository<DocumentRecord, Long> {
    List<DocumentRecord> findByEntityTypeAndEntityIdOrderByCreatedAtDesc(String entityType, Long entityId);
}

