package com.localhub.booking.service;

import com.localhub.booking.dto.BookingRequest;
import com.localhub.booking.dto.BookingResponse;
import com.localhub.booking.entity.Booking;
import com.localhub.booking.repository.BookingRepository;
import com.localhub.common.ResourceNotFoundException;
import com.localhub.location.entity.Location;
import com.localhub.location.repository.LocationRepository;
import com.localhub.professional.entity.ProfessionalProfile;
import com.localhub.professional.repository.ProfessionalProfileRepository;
import com.localhub.service.entity.ServiceItem;
import com.localhub.service.repository.ServiceItemRepository;
import com.localhub.user.entity.User;
import com.localhub.user.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
public class BookingService {

    private static final Set<String> VALID_STATUSES = Set.of("REQUESTED", "ACCEPTED", "REJECTED", "SCHEDULED", "COMPLETED");

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final ProfessionalProfileRepository professionalRepository;
    private final ServiceItemRepository serviceItemRepository;
    private final LocationRepository locationRepository;

    public BookingService(
            BookingRepository bookingRepository,
            UserRepository userRepository,
            ProfessionalProfileRepository professionalRepository,
            ServiceItemRepository serviceItemRepository,
            LocationRepository locationRepository
    ) {
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.professionalRepository = professionalRepository;
        this.serviceItemRepository = serviceItemRepository;
        this.locationRepository = locationRepository;
    }

    @Transactional
    public BookingResponse create(String customerEmail, BookingRequest request) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
        ProfessionalProfile pro = professionalRepository.findById(request.professionalId())
                .orElseThrow(() -> new ResourceNotFoundException("Professional not found"));
        ServiceItem service = serviceItemRepository.findById(request.serviceId())
                .orElseThrow(() -> new ResourceNotFoundException("Service not found"));
        Location location = locationRepository.findById(request.locationId())
                .orElseThrow(() -> new ResourceNotFoundException("Location not found"));

        Booking booking = new Booking();
        booking.setCustomer(customer);
        booking.setProfessional(pro);
        booking.setService(service);
        booking.setLocation(location);
        booking.setScheduledAt(request.scheduledAt());
        booking.setProblemDescription(request.problemDescription().trim());
        booking.setStatus("REQUESTED");

        return BookingResponse.from(bookingRepository.save(booking));
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getMyBookings(String customerEmail) {
        return bookingRepository.findByCustomerEmailOrderByCreatedAtDesc(customerEmail)
                .stream()
                .map(BookingResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getProfessionalBookings(String proEmail) {
        return bookingRepository.findByProfessionalUserEmailOrderByCreatedAtDesc(proEmail)
                .stream()
                .map(BookingResponse::from)
                .toList();
    }

    @Transactional
    public BookingResponse updateStatus(Long id, String proEmail, String newStatus) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        if (!booking.getProfessional().getUser().getEmail().equals(proEmail)) {
            throw new AccessDeniedException("You do not own this booking");
        }
        String normalized = newStatus.trim().toUpperCase();
        if (!VALID_STATUSES.contains(normalized)) {
            throw new IllegalArgumentException("Invalid booking status: " + newStatus);
        }
        booking.setStatus(normalized);
        return BookingResponse.from(bookingRepository.save(booking));
    }
}

