package com.localhub.booking.repository;

import com.localhub.booking.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByCustomerEmailOrderByCreatedAtDesc(String email);
    List<Booking> findByProfessionalUserEmailOrderByCreatedAtDesc(String email);
}

