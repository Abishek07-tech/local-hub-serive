package com.localhub.ownerops.service;

import com.localhub.common.ResourceNotFoundException;
import com.localhub.ownerops.dto.*;
import com.localhub.ownerops.entity.Lease;
import com.localhub.ownerops.entity.OwnerNote;
import com.localhub.ownerops.entity.RentPayment;
import com.localhub.ownerops.repository.LeaseRepository;
import com.localhub.ownerops.repository.OwnerNoteRepository;
import com.localhub.ownerops.repository.RentPaymentRepository;
import com.localhub.user.entity.User;
import com.localhub.user.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Set;

@Service
public class OwnerOpsService {

    private static final Set<String> VALID_LEASE_STATUSES = Set.of("ACTIVE", "ENDED", "RENEWAL_DUE");

    private final LeaseRepository leaseRepository;
    private final RentPaymentRepository paymentRepository;
    private final OwnerNoteRepository noteRepository;
    private final UserRepository userRepository;

    public OwnerOpsService(
            LeaseRepository leaseRepository,
            RentPaymentRepository paymentRepository,
            OwnerNoteRepository noteRepository,
            UserRepository userRepository
    ) {
        this.leaseRepository = leaseRepository;
        this.paymentRepository = paymentRepository;
        this.noteRepository = noteRepository;
        this.userRepository = userRepository;
    }

    private User requireUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    // ---- Leases ----

    @Transactional(readOnly = true)
    public List<LeaseResponse> getMyLeases(String email) {
        User owner = requireUser(email);
        return leaseRepository.findByOwnerIdOrderByLeaseEndDateAsc(owner.getId())
                .stream()
                .map(this::toLeaseResponse)
                .toList();
    }

    @Transactional
    public LeaseResponse createLease(String email, LeaseRequest request) {
        User owner = requireUser(email);
        Lease lease = new Lease();
        lease.setOwner(owner);
        lease.setPropertyTitle(request.propertyTitle());
        lease.setTenantName(request.tenantName());
        lease.setTenantEmail(request.tenantEmail());
        lease.setTenantPhone(request.tenantPhone());
        lease.setMoveInDate(request.moveInDate());
        lease.setLeaseEndDate(request.leaseEndDate());
        lease.setMonthlyRent(request.monthlyRent());
        lease.setDepositAmount(request.depositAmount());
        long daysLeft = ChronoUnit.DAYS.between(LocalDate.now(), request.leaseEndDate());
        lease.setStatus(daysLeft <= 45 ? "RENEWAL_DUE" : "ACTIVE");
        return toLeaseResponse(leaseRepository.save(lease));
    }

    @Transactional
    public LeaseResponse updateLeaseStatus(Long leaseId, String email, String rawStatus) {
        User owner = requireUser(email);
        Lease lease = leaseRepository.findById(leaseId)
                .orElseThrow(() -> new ResourceNotFoundException("Lease not found"));
        if (!lease.getOwner().getId().equals(owner.getId())) {
            throw new AccessDeniedException("Not authorized to update this lease");
        }
        String status = rawStatus.toUpperCase();
        if (!VALID_LEASE_STATUSES.contains(status)) {
            throw new IllegalArgumentException("Invalid lease status: " + rawStatus);
        }
        lease.setStatus(status);
        return toLeaseResponse(leaseRepository.save(lease));
    }

    private LeaseResponse toLeaseResponse(Lease l) {
        long daysLeft = Math.max(0, ChronoUnit.DAYS.between(LocalDate.now(), l.getLeaseEndDate()));
        return new LeaseResponse(
                l.getId(),
                l.getPropertyTitle(),
                l.getTenantName(),
                l.getTenantEmail(),
                l.getTenantPhone(),
                l.getMoveInDate(),
                l.getLeaseEndDate(),
                l.getMonthlyRent(),
                l.getDepositAmount(),
                l.getStatus(),
                daysLeft
        );
    }

    // ---- Rent Payments ----

    @Transactional(readOnly = true)
    public List<RentPaymentResponse> getMyPayments(String email) {
        User owner = requireUser(email);
        return paymentRepository.findByOwnerIdOrderByCreatedAtDesc(owner.getId())
                .stream()
                .map(this::toPaymentResponse)
                .toList();
    }

    @Transactional
    public RentPaymentResponse createPayment(String email, RentPaymentRequest request) {
        User owner = requireUser(email);
        RentPayment payment = new RentPayment();
        payment.setOwner(owner);
        if (request.leaseId() != null) {
            Lease lease = leaseRepository.findById(request.leaseId())
                    .orElseThrow(() -> new ResourceNotFoundException("Lease not found"));
            if (!lease.getOwner().getId().equals(owner.getId())) {
                throw new AccessDeniedException("Not authorized to link this lease");
            }
            payment.setLease(lease);
        }
        payment.setTenantName(request.tenantName());
        payment.setTenantPhone(request.tenantPhone());
        payment.setPropertyTitle(request.propertyTitle());
        payment.setBillingMonth(request.billingMonth());
        payment.setMonthlyAmount(request.monthlyAmount());
        payment.setPaid(request.paid());
        payment.setPaidAt(request.paid() ? OffsetDateTime.now() : null);
        return toPaymentResponse(paymentRepository.save(payment));
    }

    @Transactional
    public RentPaymentResponse setPaymentPaid(Long paymentId, String email, boolean paid) {
        User owner = requireUser(email);
        RentPayment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment record not found"));
        if (!payment.getOwner().getId().equals(owner.getId())) {
            throw new AccessDeniedException("Not authorized to update this payment");
        }
        payment.setPaid(paid);
        payment.setPaidAt(paid ? OffsetDateTime.now() : null);
        return toPaymentResponse(paymentRepository.save(payment));
    }

    private RentPaymentResponse toPaymentResponse(RentPayment p) {
        return new RentPaymentResponse(
                p.getId(),
                p.getLease() != null ? p.getLease().getId() : null,
                p.getTenantName(),
                p.getTenantPhone(),
                p.getPropertyTitle(),
                p.getBillingMonth(),
                p.getMonthlyAmount(),
                p.isPaid(),
                p.getPaidAt()
        );
    }

    // ---- Owner Notes ----

    @Transactional(readOnly = true)
    public List<OwnerNoteResponse> getMyNotes(String email) {
        User owner = requireUser(email);
        return noteRepository.findByOwnerIdOrderByCreatedAtDesc(owner.getId())
                .stream()
                .map(this::toNoteResponse)
                .toList();
    }

    @Transactional
    public OwnerNoteResponse createNote(String email, OwnerNoteRequest request) {
        User owner = requireUser(email);
        OwnerNote note = new OwnerNote();
        note.setOwner(owner);
        note.setTitle(request.title());
        note.setContent(request.content());
        note.setMediaName(request.mediaName());
        note.setMediaType(request.mediaType());
        return toNoteResponse(noteRepository.save(note));
    }

    @Transactional
    public void deleteNote(Long noteId, String email) {
        User owner = requireUser(email);
        OwnerNote note = noteRepository.findById(noteId)
                .orElseThrow(() -> new ResourceNotFoundException("Note not found"));
        if (!note.getOwner().getId().equals(owner.getId())) {
            throw new AccessDeniedException("Not authorized to delete this note");
        }
        noteRepository.delete(note);
    }

    private OwnerNoteResponse toNoteResponse(OwnerNote n) {
        return new OwnerNoteResponse(
                n.getId(),
                n.getTitle(),
                n.getContent(),
                n.getMediaName(),
                n.getMediaType(),
                n.getCreatedAt()
        );
    }
}
