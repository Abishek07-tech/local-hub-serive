package com.localhub.professional.repository;

import com.localhub.professional.entity.ProfessionalProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProfessionalProfileRepository extends JpaRepository<ProfessionalProfile, Long> {

    Optional<ProfessionalProfile> findByUserEmail(String email);

    @Query("""
            SELECT DISTINCT p FROM ProfessionalProfile p
            LEFT JOIN p.services s
            LEFT JOIN p.serviceAreas a
            WHERE (:serviceId IS NULL OR s.id = :serviceId)
              AND (:locationId IS NULL OR a.id = :locationId)
            ORDER BY p.experienceYears DESC, p.id DESC
            """)
    List<ProfessionalProfile> searchProfessionals(
            @Param("serviceId") Long serviceId,
            @Param("locationId") Long locationId
    );
}

