package com.localhub.quotation.service;

import com.localhub.booking.entity.Booking;
import com.localhub.booking.repository.BookingRepository;
import com.localhub.common.ResourceNotFoundException;
import com.localhub.job.entity.Job;
import com.localhub.job.entity.JobStatusHistory;
import com.localhub.job.repository.JobRepository;
import com.localhub.quotation.dto.QuotationRequest;
import com.localhub.quotation.dto.QuotationResponse;
import com.localhub.quotation.entity.Quotation;
import com.localhub.quotation.repository.QuotationRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class QuotationService {

    private final QuotationRepository quotationRepository;
    private final BookingRepository bookingRepository;
    private final JobRepository jobRepository;

    public QuotationService(
            QuotationRepository quotationRepository,
            BookingRepository bookingRepository,
            JobRepository jobRepository
    ) {
        this.quotationRepository = quotationRepository;
        this.bookingRepository = bookingRepository;
        this.jobRepository = jobRepository;
    }

    @Transactional
    public QuotationResponse create(String proEmail, QuotationRequest request) {
        Booking booking = bookingRepository.findById(request.bookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        if (!booking.getProfessional().getUser().getEmail().equals(proEmail)) {
            throw new AccessDeniedException("You do not own this booking");
        }

        List<Quotation> existing = quotationRepository.findByBookingIdOrderByVersionNumberDesc(booking.getId());
        int nextVersion = existing.isEmpty() ? 1 : existing.get(0).getVersionNumber() + 1;

        BigDecimal inspection = request.inspectionCharge() != null ? request.inspectionCharge() : BigDecimal.ZERO;
        BigDecimal labour = request.labourCharge() != null ? request.labourCharge() : BigDecimal.ZERO;
        BigDecimal materials = request.materialsCharge() != null ? request.materialsCharge() : BigDecimal.ZERO;
        BigDecimal taxes = request.taxes() != null ? request.taxes() : BigDecimal.ZERO;
        BigDecimal total = inspection.add(labour).add(materials).add(taxes);

        Quotation quote = new Quotation();
        quote.setBooking(booking);
        quote.setVersionNumber(nextVersion);
        quote.setInspectionCharge(inspection);
        quote.setLabourCharge(labour);
        quote.setMaterialsCharge(materials);
        quote.setTaxes(taxes);
        quote.setTotalAmount(total);
        quote.setWorkDescription(request.workDescription().trim());
        quote.setValidUntil(request.validUntil());
        quote.setStatus("PENDING");

        return QuotationResponse.from(quotationRepository.save(quote));
    }

    @Transactional(readOnly = true)
    public List<QuotationResponse> getMyCustomerQuotes(String customerEmail) {
        return quotationRepository.findByBookingCustomerEmailOrderByCreatedAtDesc(customerEmail)
                .stream()
                .map(QuotationResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<QuotationResponse> getMyProfessionalQuotes(String proEmail) {
        return quotationRepository.findByBookingProfessionalUserEmailOrderByCreatedAtDesc(proEmail)
                .stream()
                .map(QuotationResponse::from)
                .toList();
    }

    @Transactional
    public QuotationResponse accept(Long quoteId, String customerEmail) {
        Quotation quote = quotationRepository.findById(quoteId)
                .orElseThrow(() -> new ResourceNotFoundException("Quotation not found"));
        if (!quote.getBooking().getCustomer().getEmail().equals(customerEmail)) {
            throw new AccessDeniedException("You do not own this booking");
        }
        if (!"PENDING".equals(quote.getStatus())) {
            throw new IllegalArgumentException("Only PENDING quotations can be accepted");
        }

        quote.setStatus("ACCEPTED");
        Booking booking = quote.getBooking();
        booking.setStatus("SCHEDULED");
        bookingRepository.save(booking);

        Job job = new Job();
        job.setBooking(booking);
        job.setQuotation(quote);
        job.setStatus("SCHEDULED");

        JobStatusHistory history = new JobStatusHistory();
        history.setJob(job);
        history.setFromStatus(null);
        history.setToStatus("SCHEDULED");
        history.setChangedBy(booking.getCustomer());
        history.setNote("Job created from accepted quotation v" + quote.getVersionNumber());
        job.getStatusHistory().add(history);

        jobRepository.save(job);
        return QuotationResponse.from(quotationRepository.save(quote));
    }

    @Transactional
    public QuotationResponse reject(Long quoteId, String customerEmail) {
        Quotation quote = quotationRepository.findById(quoteId)
                .orElseThrow(() -> new ResourceNotFoundException("Quotation not found"));
        if (!quote.getBooking().getCustomer().getEmail().equals(customerEmail)) {
            throw new AccessDeniedException("You do not own this booking");
        }
        if (!"PENDING".equals(quote.getStatus())) {
            throw new IllegalArgumentException("Only PENDING quotations can be rejected");
        }
        quote.setStatus("REJECTED");
        return QuotationResponse.from(quotationRepository.save(quote));
    }
}

