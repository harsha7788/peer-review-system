package com.peerreview.repository;

import com.peerreview.model.ReviewAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ReviewAssignmentRepository extends JpaRepository<ReviewAssignment, Long> {

    List<ReviewAssignment> findByReviewerId(Long reviewerId);

    List<ReviewAssignment> findBySubmissionId(Long submissionId);

    Optional<ReviewAssignment> findByReviewerIdAndSubmissionId(Long reviewerId, Long submissionId);

    @Query("""
        SELECT ra FROM ReviewAssignment ra
        WHERE ra.submission.assignment.id = :assignmentId
    """)
    List<ReviewAssignment> findByAssignmentId(@Param("assignmentId") Long assignmentId);

    @Query("""
        SELECT COUNT(ra) FROM ReviewAssignment ra
        WHERE ra.submission.assignment.id = :assignmentId
    """)
    long countByAssignmentId(@Param("assignmentId") Long assignmentId);

    boolean existsByReviewerIdAndSubmissionId(Long reviewerId, Long submissionId);

    // Analytics methods
    long countByStatus(ReviewAssignment.Status status);
    
    long countByReviewerIdAndStatus(Long reviewerId, ReviewAssignment.Status status);

    /**
     * Returns a flat DTO projection for all review assignments belonging to a reviewer.
     * Explicit JOINs ensure no lazy-loading occurs — all required data is fetched
     * in a single SQL query.
     */
    @Query("""
        SELECT new com.peerreview.dto.ReviewAssignmentDTO(
            ra.id,
            sub.id,
            sub.content,
            student.name,
            assign.id,
            assign.title,
            ra.status
        )
        FROM ReviewAssignment ra
        JOIN ra.submission sub
        JOIN sub.student student
        JOIN sub.assignment assign
        WHERE ra.reviewer.id = :reviewerId
        ORDER BY ra.id DESC
    """)
    List<com.peerreview.dto.ReviewAssignmentDTO> findDTOsByReviewerId(@Param("reviewerId") Long reviewerId);
}
