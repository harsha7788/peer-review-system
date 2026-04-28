package com.peerreview.service;

import com.peerreview.dto.FeedbackResponseDTO;
import com.peerreview.dto.RatingSummaryDTO;
import com.peerreview.dto.ReviewRequest;
import com.peerreview.model.Review;
import com.peerreview.model.Submission;
import com.peerreview.model.User;
import com.peerreview.repository.ReviewRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReviewService {

    private static final Logger log = LoggerFactory.getLogger(ReviewService.class);

    private final ReviewRepository reviewRepository;
    private final UserService userService;
    private final SubmissionService submissionService;

    public ReviewService(ReviewRepository reviewRepository,
                         UserService userService,
                         SubmissionService submissionService) {
        this.reviewRepository = reviewRepository;
        this.userService = userService;
        this.submissionService = submissionService;
    }

    @Transactional
    public Review submitReview(ReviewRequest request, String username) {
        if (request.getRating() < 1 || request.getRating() > 5) {
            throw new IllegalArgumentException("Rating must be between 1 and 5");
        }
        if (request.getSubmissionId() == null) {
            throw new IllegalArgumentException("Submission ID is required");
        }

        User reviewer = userService.findByEmail(username);
        log.info("Review from reviewer: {} (ID: {})", reviewer.getEmail(), reviewer.getId());

        Submission submission = submissionService.findById(request.getSubmissionId());
        log.info("Reviewing submission ID: {}", submission.getId());

        if (reviewer.getId().equals(submission.getStudent().getId())) {
            throw new IllegalStateException("You cannot review your own submission");
        }

        if (reviewRepository.existsByReviewerIdAndSubmissionId(reviewer.getId(), submission.getId())) {
            throw new IllegalStateException("You have already reviewed this submission");
        }

        Review review = Review.builder()
                .rating(request.getRating())
                .comment(request.getComment() != null ? request.getComment().trim() : "")
                .reviewer(reviewer)
                .submission(submission)
                .build();

        Review saved = reviewRepository.save(review);
        log.info("Review created with ID: {}", saved.getId());
        return saved;
    }

    @Transactional(readOnly = true)
    public List<Review> getBySubmission(Long submissionId) {
        log.info("Fetching reviews for submission ID: {}", submissionId);
        submissionService.findById(submissionId); // verify exists
        return reviewRepository.findBySubmissionId(submissionId);
    }

    @Transactional(readOnly = true)
    public List<Review> getByReviewer(Long reviewerId) {
        log.info("Fetching reviews by reviewer ID: {}", reviewerId);
        return reviewRepository.findByReviewerId(reviewerId);
    }

    /**
     * GET /api/reviews/received/{studentId}
     * Returns feedback DTOs for all reviews received by a student.
     * Uses a single JOIN FETCH query — no N+1.
     */
    @Transactional(readOnly = true)
    public List<FeedbackResponseDTO> getFeedbackByStudent(Long studentId) {
        log.info("Fetching feedback for student ID: {}", studentId);
        List<Review> reviews = reviewRepository.findReceivedByStudentId(studentId);
        return reviews.stream()
                .map(r -> FeedbackResponseDTO.builder()
                        .reviewId(r.getId())
                        .assignmentId(r.getSubmission().getAssignment().getId())
                        .assignmentTitle(r.getSubmission().getAssignment().getTitle())
                        .submissionContent(r.getSubmission().getContent())
                        .reviewerName(r.getReviewer().getName())
                        .rating(r.getRating())
                        .comment(r.getComment())
                        .createdAt(r.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    /**
     * GET /api/reviews/average/{studentId}
     * Returns overall average rating, total review count, and per-assignment breakdown.
     * Uses aggregate SQL queries — no entity loading, no in-memory computation.
     */
    @Transactional(readOnly = true)
    public RatingSummaryDTO getRatingSummary(Long studentId) {
        log.info("Fetching rating summary for student ID: {}", studentId);

        // Single aggregate query for overall stats
        Object[] aggregate = reviewRepository.findAggregateByStudentId(studentId);
        double overallAvg = aggregate[0] != null ? ((Number) aggregate[0]).doubleValue() : 0.0;
        int totalReviews = aggregate[1] != null ? ((Number) aggregate[1]).intValue() : 0;

        // Single aggregate query for per-assignment breakdown
        List<Object[]> assignmentRows = reviewRepository.findAssignmentAggregatesByStudentId(studentId);
        List<RatingSummaryDTO.AssignmentRatingDTO> assignmentRatings = assignmentRows.stream()
                .map(row -> RatingSummaryDTO.AssignmentRatingDTO.builder()
                        .assignmentId(((Number) row[0]).longValue())
                        .assignmentTitle((String) row[1])
                        .averageRating(row[2] != null ? ((Number) row[2]).doubleValue() : 0.0)
                        .reviewCount(row[3] != null ? ((Number) row[3]).intValue() : 0)
                        .build())
                .collect(Collectors.toList());

        return RatingSummaryDTO.builder()
                .overallAverageRating(overallAvg)
                .totalReviewsReceived(totalReviews)
                .assignmentRatings(assignmentRatings)
                .build();
    }
}
