package com.peerreview.controller;

import com.peerreview.dto.FeedbackResponseDTO;
import com.peerreview.dto.RatingSummaryDTO;
import com.peerreview.dto.ReviewRequest;
import com.peerreview.model.Review;
import com.peerreview.service.ReviewService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private static final Logger log = LoggerFactory.getLogger(ReviewController.class);

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping
    public ResponseEntity<?> submitReview(@RequestBody ReviewRequest request, Authentication auth) {
        try {
            log.info("Review submission from user: {}", auth.getName());
            Review review = reviewService.submitReview(request, auth.getName());
            log.info("Review created with ID: {}", review.getId());
            return ResponseEntity.ok(review);
        } catch (IllegalStateException e) {
            // Duplicate review or self-review
            log.warn("Review conflict for user {}: {}", auth.getName(), e.getMessage());
            return ResponseEntity.status(409).body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            log.error("Validation error: {}", e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error submitting review", e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to submit review"));
        }
    }

    @GetMapping("/submission/{submissionId}")
    public ResponseEntity<?> getBySubmission(@PathVariable Long submissionId, Authentication auth) {
        try {
            log.info("Fetching reviews for submission {} by user: {}", submissionId, auth.getName());
            List<Review> reviews = reviewService.getBySubmission(submissionId);
            return ResponseEntity.ok(reviews);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Error fetching reviews for submission {}", submissionId, e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to fetch reviews"));
        }
    }

    @GetMapping("/reviewer/{reviewerId}")
    public ResponseEntity<?> getByReviewer(@PathVariable Long reviewerId, Authentication auth) {
        try {
            log.info("Fetching reviews by reviewer {} for user: {}", reviewerId, auth.getName());
            List<Review> reviews = reviewService.getByReviewer(reviewerId);
            return ResponseEntity.ok(reviews);
        } catch (Exception e) {
            log.error("Error fetching reviews by reviewer {}", reviewerId, e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to fetch reviews"));
        }
    }

    @GetMapping("/received/{studentId}")
    public ResponseEntity<?> getReceived(@PathVariable Long studentId, Authentication auth) {
        try {
            log.info("Fetching received reviews for student {} by user: {}", studentId, auth.getName());
            List<FeedbackResponseDTO> feedback = reviewService.getFeedbackByStudent(studentId);
            return ResponseEntity.ok(feedback);
        } catch (Exception e) {
            log.error("Error fetching received reviews for student {}", studentId, e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to fetch feedback"));
        }
    }

    @GetMapping("/average/{studentId}")
    public ResponseEntity<?> getAverageRatings(@PathVariable Long studentId, Authentication auth) {
        try {
            log.info("Fetching rating summary for student {} by user: {}", studentId, auth.getName());
            RatingSummaryDTO summary = reviewService.getRatingSummary(studentId);
            return ResponseEntity.ok(summary);
        } catch (Exception e) {
            log.error("Error fetching rating summary for student {}", studentId, e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to fetch rating summary"));
        }
    }
}
