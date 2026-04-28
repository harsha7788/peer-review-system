package com.peerreview.controller;

import com.peerreview.dto.AssignmentRequest;
import com.peerreview.model.Assignment;
import com.peerreview.model.User;
import com.peerreview.repository.AssignmentRepository;
import com.peerreview.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/assignments")
@CrossOrigin(origins = "*")
public class AssignmentController {

    private static final Logger log = LoggerFactory.getLogger(AssignmentController.class);

    private final AssignmentRepository assignmentRepository;
    private final UserRepository userRepository;

    public AssignmentController(AssignmentRepository assignmentRepository,
                                UserRepository userRepository) {
        this.assignmentRepository = assignmentRepository;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ResponseEntity<?> createAssignment(@RequestBody AssignmentRequest request,
                                              Authentication authentication) {
        try {
            String email = authentication.getName();
            log.info("=== CREATE ASSIGNMENT ===");
            log.info("User email: {}", email);
            log.info("Title: {}", request.getTitle());
            log.info("Description: {}", request.getDescription());
            log.info("Deadline raw: {}", request.getDeadline());

            // Validate
            if (request.getTitle() == null || request.getTitle().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Title is required"));
            }
            if (request.getDescription() == null || request.getDescription().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Description is required"));
            }
            if (request.getDeadline() == null || request.getDeadline().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Deadline is required"));
            }

            // Parse deadline
            LocalDateTime deadline = parseDeadline(request.getDeadline().trim());
            log.info("Parsed deadline: {}", deadline);

            // Resolve user
            User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found: " + email));
            log.info("User found: {} (ID: {}, role: {})", user.getEmail(), user.getId(), user.getRole());

            // Build and save
            Assignment assignment = new Assignment();
            assignment.setTitle(request.getTitle().trim());
            assignment.setDescription(request.getDescription().trim());
            assignment.setDeadline(deadline);
            assignment.setCreatedBy(user);

            Assignment saved = assignmentRepository.save(assignment);
            log.info("Assignment saved with ID: {}", saved.getId());

            return ResponseEntity.ok(saved);

        } catch (IllegalArgumentException e) {
            log.error("Validation error: {}", e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Failed to create assignment: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError()
                .body(Map.of("error", e.getMessage() != null ? e.getMessage() : "Internal server error"));
        }
    }

    @GetMapping
    public ResponseEntity<?> getAllAssignments(Authentication authentication) {
        try {
            log.info("Fetching all assignments for user: {}", authentication.getName());
            List<Assignment> assignments = assignmentRepository.findAll();
            log.info("Found {} assignments", assignments.size());
            return ResponseEntity.ok(assignments);
        } catch (Exception e) {
            log.error("Failed to fetch assignments: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError()
                .body(Map.of("error", e.getMessage() != null ? e.getMessage() : "Failed to fetch assignments"));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getAssignmentById(@PathVariable Long id, Authentication authentication) {
        try {
            Assignment assignment = assignmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Assignment not found: " + id));
            return ResponseEntity.ok(assignment);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            log.error("Failed to fetch assignment {}: {}", id, e.getMessage(), e);
            return ResponseEntity.internalServerError()
                .body(Map.of("error", e.getMessage() != null ? e.getMessage() : "Failed to fetch assignment"));
        }
    }

    private LocalDateTime parseDeadline(String raw) {
        // "2025-12-31T23:59:59"
        try {
            return LocalDateTime.parse(raw, DateTimeFormatter.ISO_LOCAL_DATE_TIME);
        } catch (DateTimeParseException ignored) {}

        // "2025-12-31T23:59:59.000"
        try {
            return LocalDateTime.parse(raw, DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSS"));
        } catch (DateTimeParseException ignored) {}

        // "2025-12-31T23:59:59.000Z" (full ISO with Z — what JS toISOString() produces)
        try {
            return LocalDateTime.ofInstant(Instant.parse(raw), ZoneOffset.UTC);
        } catch (Exception ignored) {}

        throw new IllegalArgumentException(
            "Cannot parse deadline: '" + raw + "'. Use ISO format e.g. 2025-12-31T23:59:59"
        );
    }
}
