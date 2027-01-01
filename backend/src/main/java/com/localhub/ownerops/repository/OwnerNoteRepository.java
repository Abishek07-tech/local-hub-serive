package com.localhub.ownerops.repository;

import com.localhub.ownerops.entity.OwnerNote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OwnerNoteRepository extends JpaRepository<OwnerNote, Long> {
    List<OwnerNote> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);
}
