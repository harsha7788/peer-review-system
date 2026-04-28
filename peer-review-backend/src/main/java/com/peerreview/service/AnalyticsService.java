package com.peerreview.service;

import com.peerreview.dto.DashboardAnalyticsDTO;
import com.peerreview.model.User;
import com.peerreview.repository.AssignmentRepository;
import com.peerreview.repository.ReviewRepository;
import com.peerreview.repository.SubmissionRepository;
import com.peerreview.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class AnalyticsService {

    private static final Logger log = LoggerFactory.getLogger(AnalyticsService.class);

    private final AssignmentRepository assignmentRepository;
    private final SubmissionRepository submissionRepository;
    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;

    public AnalyticsService(AssignmentRepository assignmentRepository,
                            SubmissionRepository submissionRepository,
                            ReviewRepository reviewRepository,
                            UserRepository userRepository) {
        this.assignmentRepository = assignmentRepository;
        this.submissionRepository = submissionRepository;
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
    }

    public DashboardAnalyticsDTO getAdminAnalytics() {
        log.debug("Generating admin analytics");

        Long totalAssignments = assignmentRepository.count();
        Long totalSubmissions = submissionRepository.count();
        Long totalStudents = userRepository.countByRole(User.Role.STUDENT);
        Double averageRating = reviewRepository.findAverageRating();

        return DashboardAnalyticsDTO.builder()
                .totalAssignments(totalAssignments)
                .totalSubmissions(totalSubmissions)
                .completedReviews(0L)
                .pendingReviews(0L)
                .totalStudents(totalStudents)
                .averageRating(averageRating != null ? averageRating : 0.0)
                .build();
    }

    public DashboardAnalyticsDTO getStudentAnalytics(Long studentId) {
        log.debug("Generating analytics for student ID: {}", studentId);

        Long totalAssignments = assignmentRepository.count();
        Long mySubmissions = submissionRepository.countByStudentId(studentId);
        Long reviewsReceived = reviewRepository.countBySubmissionStudentId(studentId);
        Double myAverageRating = reviewRepository.findAverageRatingByStudentId(studentId);

        return DashboardAnalyticsDTO.builder()
                .totalAssignments(totalAssignments)
                .mySubmissions(mySubmissions)
                .myCompletedReviews(0L)
                .myPendingReviews(0L)
                .reviewsReceived(reviewsReceived)
                .myAverageRating(myAverageRating != null ? myAverageRating : 0.0)
                .build();
    }
}
