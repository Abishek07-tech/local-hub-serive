package com.localhub.homepassport.repository;

import com.localhub.homepassport.entity.HomePassport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface HomePassportRepository extends JpaRepository<HomePassport, Long> {
    Optional<HomePassport> findByPropertyId(Long propertyId);
}

