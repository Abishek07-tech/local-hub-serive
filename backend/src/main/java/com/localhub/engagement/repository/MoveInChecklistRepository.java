package com.localhub.engagement.repository;

import com.localhub.engagement.entity.MoveInChecklistItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MoveInChecklistRepository extends JpaRepository<MoveInChecklistItem, Long> {
    List<MoveInChecklistItem> findByUserIdOrderByItemKeyAsc(Long userId);
    Optional<MoveInChecklistItem> findByUserIdAndItemKey(Long userId, String itemKey);
}
