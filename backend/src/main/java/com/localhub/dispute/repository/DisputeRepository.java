package com.localhub.dispute.repository;

import com.localhub.dispute.entity.Dispute;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DisputeRepository extends JpaRepository<Dispute, Long> {
    List<Dispute> findByRaisedByEmailOrderByCreatedAtDesc(String email);
    List<Dispute> findAllByOrderByCreatedAtDesc();
}

