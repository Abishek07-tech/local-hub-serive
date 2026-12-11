package com.localhub.property.repository;

import com.localhub.property.entity.Property;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PropertyRepository extends JpaRepository<Property, Long> {
    List<Property> findByOwnerEmailOrderByCreatedAtDesc(String email);
}

