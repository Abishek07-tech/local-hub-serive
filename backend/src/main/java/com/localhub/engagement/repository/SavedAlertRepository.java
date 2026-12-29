package com.localhub.engagement.repository;

import com.localhub.engagement.entity.SavedAlert;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SavedAlertRepository extends JpaRepository<SavedAlert, Long> {
    List<SavedAlert> findByUserIdOrderByCreatedAtDesc(Long userId);
}
