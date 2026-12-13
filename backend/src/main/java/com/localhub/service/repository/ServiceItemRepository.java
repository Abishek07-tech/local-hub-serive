package com.localhub.service.repository;

import com.localhub.service.entity.ServiceItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServiceItemRepository extends JpaRepository<ServiceItem, Long> {
    List<ServiceItem> findByCategoryIdOrderByNameAsc(Long categoryId);
    List<ServiceItem> findAllByOrderByNameAsc();
}

