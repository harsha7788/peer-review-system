package com.peerreview.controller;

import com.peerreview.dto.SubmissionRequest;
import com.peerreview.model.Submission;
import com.peerreview.service.SubmissionService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/submissions")
public class SubmissionController {

    private static final Logger log = LoggerFactory.getLogger(SubmissionController.class);

    private final SubmissionService submissionService;

    public SubmissionController(SubmissionService submissionService) {
        this.submissionService = submissionService;
    }

    @PostMapping
    public ResponseEntity<?> submit(@RequestBody SubmissionRequest request, Authentication auth) {
        try {
            log.info("Submission request from user: {}", auth.getName());
            Submission submission = submissionService.submit(request, auth.getName());
            log.info("Submission created with ID: {}", submission.getId());
            return ResponseEntity.ok(submission);
        } catch (IllegalStateException e) {
            // Duplicate submission
            log.warn("Duplicate submission attempt by {}: {}", auth.getName(), e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            log.error("Validation error: {}", e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error creating submission", e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to create submission"));
        }
    }

    @GetMapping("/assignment/{assignmentId}")
    public ResponseEntity<?> getByAssignment(@PathVariable Long assignmentId, Authentication auth) {
        try {
            log.info("Fetching submissions for assignment {} by user: {}", assignmentId, auth.getName());
            List<Submission> submissions = submissionService.getByAssignment(assignmentId);
            return ResponseEntity.ok(submissions);
        } catch (IllegalArgumentException e) {
            log.error("Assignment not found: {}", assignmentId);
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Error fetching submissions for assignment {}", assignmentId, e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to fetch submissions"));
        }
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<?> getByStudent(@PathVariable Long studentId, Authentication auth) {
        try {
            log.info("Fetching submissions for student {} by user: {}", studentId, auth.getName());
            List<Submission> submissions = submissionService.getByStudent(studentId);
            return ResponseEntity.ok(submissions);
        } catch (Exception e) {
            log.error("Error fetching submissions for student {}", studentId, e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to fetch submissions"));
        }
    }
}
