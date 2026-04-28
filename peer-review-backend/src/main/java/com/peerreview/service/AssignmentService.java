package com.peerreview.service;

import com.peerreview.dto.AssignmentRequest;
import com.peerreview.model.Assignment;
import com.peerreview.model.User;
import com.peerreview.repository.AssignmentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;

@Service
public class AssignmentService {

    private static final Logger log = LoggerFactory.getLogger(AssignmentService.class);

    private final AssignmentRepository assignmentRepository;
    private final UserService userService;

    public AssignmentService(AssignmentRepository assignmentRepository, UserService userService) {
        this.assignmentRepository = assignmentRepository;
        this.userService = userService;
    }

    @Transactional
    public Assignment create(AssignmentRequest request, String username) {
        log.info("Creating assignment for user: {}", username);

        // Validate fields
        if (request.getTitle() == null || request.getTitle().trim().isEmpty()) {
            throw new IllegalArgumentException("Title is required");
        }
        if (request.getDescription() == null || request.getDescription().trim().isEmpty()) {
            throw new IllegalArgumentException("Description is required");
        }
        if (request.getDeadline() == null || request.getDeadline().trim().isEmpty()) {
            throw new IllegalArgumentException("Deadline is required");
        }

        // Parse deadline — accept both "2025-12-31T23:59:59" and "2025-12-31T23:59:59.000Z"
        LocalDateTime deadline = parseDeadline(request.getDeadline().trim());
        log.info("Parsed deadline: {}", deadline);

        // Resolve user from JWT email
        User user = userService.findByEmail(username);
        log.info("User found: {} (ID: {})", user.getEmail(), user.getId());

        Assignment assignment = new Assignment();
        assignment.setTitle(request.getTitle().trim());
        assignment.setDescription(request.getDescription().trim());
        assignment.setDeadline(deadline);
        assignment.setCreatedBy(user);

        Assignment saved = assignmentRepository.save(assignment);
        log.info("Assignment created with ID: {}", saved.getId());
        return saved;
    }

    private LocalDateTime parseDeadline(String raw) {
        // Try plain LocalDateTime format first: 2025-12-31T23:59:59
        try {
            return LocalDateTime.parse(raw, DateTimeFormatter.ISO_LOCAL_DATE_TIME);
        } catch (DateTimeParseException ignored) {}

        // Try with milliseconds: 2025-12-31T23:59:59.000
        try {
            return LocalDateTime.parse(raw, DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSS"));
        } catch (DateTimeParseException ignored) {}

        // Try full ISO instant (with Z): 2025-12-31T23:59:59.000Z
        try {
            return LocalDateTime.ofInstant(Instant.parse(raw), ZoneOffset.UTC);
        } catch (Exception ignored) {}

        throw new IllegalArgumentException(
            "Invalid deadline format: '" + raw + "'. Expected ISO format e.g. 2025-12-31T23:59:59"
        );
    }

    @Transactional(readOnly = true)
    public List<Assignment> getAll() {
        log.info("Fetching all assignments");
        return assignmentRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Assignment findById(Long id) {
        return assignmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Assignment not found: " + id));
    }
}
