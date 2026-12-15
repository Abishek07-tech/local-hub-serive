package com.localhub.review.service;

import com.localhub.common.DuplicateResourceException;
import com.localhub.common.ResourceNotFoundException;
import com.localhub.job.entity.Job;
import com.localhub.job.repository.JobRepository;
import com.localhub.review.dto.ReviewRequest;
import com.localhub.review.dto.ReviewResponse;
import com.localhub.review.entity.Review;
import com.localhub.review.repository.ReviewRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final JobRepository jobRepository;

    public ReviewService(ReviewRepository reviewRepository, JobRepository jobRepository) {
        this.reviewRepository = reviewRepository;
        this.jobRepository = jobRepository;
    }

    @Transactional
    public ReviewResponse create(String customerEmail, ReviewRequest request) {
        Job job = jobRepository.findById(request.jobId())
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        if (!job.getBooking().getCustomer().getEmail().equals(customerEmail)) {
            throw new AccessDeniedException("You can only review your own jobs");
        }
        if (!"COMPLETED".equals(job.getStatus()) && !"CLOSED".equals(job.getStatus())) {
            throw new IllegalArgumentException("Only COMPLETED or CLOSED jobs can be reviewed");
        }
        if (reviewRepository.existsByJobId(job.getId())) {
            throw new DuplicateResourceException("Job has already been reviewed");
        }

        Review review = new Review();
        review.setJob(job);
        review.setCustomer(job.getBooking().getCustomer());
        review.setRating(request.rating());
        review.setComment(request.comment());

        return ReviewResponse.from(reviewRepository.save(review));
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> getForProfessional(Long professionalId) {
        return reviewRepository.findByJobBookingProfessionalIdOrderByCreatedAtDesc(professionalId)
                .stream()
                .map(ReviewResponse::from)
                .toList();
    }
}

