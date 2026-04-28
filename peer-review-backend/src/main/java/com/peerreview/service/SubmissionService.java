package com.peerreview.service;

import com.peerreview.dto.SubmissionRequest;
import com.peerreview.model.Assignment;
import com.peerreview.model.Submission;
import com.peerreview.model.User;
import com.peerreview.repository.SubmissionRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class SubmissionService {

    private static final Logger log = LoggerFactory.getLogger(SubmissionService.class);

    private final SubmissionRepository submissionRepository;
    private final UserService userService;
    private final AssignmentService assignmentService;

    public SubmissionService(SubmissionRepository submissionRepository,
                             UserService userService,
                             AssignmentService assignmentService) {
        this.submissionRepository = submissionRepository;
        this.userService = userService;
        this.assignmentService = assignmentService;
    }

    @Transactional
    public Submission submit(SubmissionRequest request, String username) {
        // Validate input
        if (request.getContent() == null || request.getContent().trim().isEmpty()) {
            throw new IllegalArgumentException("Content is required");
        }
        if (request.getAssignmentId() == null) {
            throw new IllegalArgumentException("Assignment ID is required");
        }

        // Resolve student from JWT username (email)
        User student = userService.findByEmail(username);
        log.info("Submitting for student: {} (ID: {})", student.getEmail(), student.getId());

        // Resolve assignment
        Assignment assignment = assignmentService.findById(request.getAssignmentId());
        log.info("Assignment found: {} (ID: {})", assignment.getTitle(), assignment.getId());

        // Check for duplicate submission
        if (submissionRepository.existsByStudentIdAndAssignmentId(student.getId(), assignment.getId())) {
            throw new IllegalStateException("You have already submitted for this assignment");
        }

        Submission submission = Submission.builder()
                .content(request.getContent().trim())
                .student(student)
                .assignment(assignment)
                .build();

        Submission saved = submissionRepository.save(submission);
        log.info("Submission created with ID: {}", saved.getId());
        return saved;
    }

    @Transactional(readOnly = true)
    public List<Submission> getByAssignment(Long assignmentId) {
        log.info("Fetching submissions for assignment ID: {}", assignmentId);
        // Verify assignment exists first
        assignmentService.findById(assignmentId);
        return submissionRepository.findByAssignmentId(assignmentId);
    }

    @Transactional(readOnly = true)
    public List<Submission> getByStudent(Long studentId) {
        log.info("Fetching submissions for student ID: {}", studentId);
        return submissionRepository.findByStudentId(studentId);
    }

    @Transactional(readOnly = true)
    public Submission findById(Long id) {
        return submissionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Submission not found: " + id));
    }
}
