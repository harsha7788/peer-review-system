package com.peerreview.repository;

import com.peerreview.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    // Single JOIN FETCH — loads reviewer + submission + student + assignment in one query
    @Query("""
        SELECT r FROM Review r
        JOIN FETCH r.reviewer
        JOIN FETCH r.submission s
        JOIN FETCH s.student
        JOIN FETCH s.assignment
        WHERE s.id = :submissionId
        ORDER BY r.id DESC
    """)
    List<Review> findBySubmissionId(@Param("submissionId") Long submissionId);

    @Query("""
        SELECT r FROM Review r
        JOIN FETCH r.reviewer
        JOIN FETCH r.submission s
        JOIN FETCH s.student
        JOIN FETCH s.assignment
        WHERE r.reviewer.id = :reviewerId
        ORDER BY r.id DESC
    """)
    List<Review> findByReviewerId(@Param("reviewerId") Long reviewerId);

    boolean existsByReviewerIdAndSubmissionId(Long reviewerId, Long submissionId);

    // Optimized: fetch all reviews received by a student with all associations in one query
    @Query("""
        SELECT r FROM Review r
        JOIN FETCH r.reviewer
        JOIN FETCH r.submission s
        JOIN FETCH s.student
        JOIN FETCH s.assignment a
        WHERE s.student.id = :studentId
        ORDER BY a.title ASC, r.id DESC
    """)
    List<Review> findReceivedByStudentId(@Param("studentId") Long studentId);

    // Aggregate query: overall average and total count — no entity loading needed
    @Query("""
        SELECT AVG(r.rating), COUNT(r)
        FROM Review r
        WHERE r.submission.student.id = :studentId
    """)
    Object[] findAggregateByStudentId(@Param("studentId") Long studentId);

    // Aggregate query: per-assignment average and count — one query, no entity loading
    @Query("""
        SELECT a.id, a.title, AVG(r.rating), COUNT(r)
        FROM Review r
        JOIN r.submission s
        JOIN s.assignment a
        WHERE s.student.id = :studentId
        GROUP BY a.id, a.title
        ORDER BY a.title ASC
    """)
    List<Object[]> findAssignmentAggregatesByStudentId(@Param("studentId") Long studentId);

    // Used by AnalyticsService — platform-wide average
    @Query("SELECT AVG(r.rating) FROM Review r")
    Double findAverageRating();

    // Used by AnalyticsService — count reviews received by a student
    @Query("SELECT COUNT(r) FROM Review r WHERE r.submission.student.id = :studentId")
    Long countBySubmissionStudentId(@Param("studentId") Long studentId);

    // Used by AnalyticsService — average rating received by a student
    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.submission.student.id = :studentId")
    Double findAverageRatingByStudentId(@Param("studentId") Long studentId);
}
