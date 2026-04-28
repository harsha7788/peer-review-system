package com.peerreview.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardAnalyticsDTO {
    
    private Long totalAssignments;
    private Long totalSubmissions;
    private Long completedReviews;
    private Long pendingReviews;
    private Long totalStudents;
    private Double averageRating;
    
    // Student-specific analytics
    private Long mySubmissions;
    private Long myCompletedReviews;
    private Long myPendingReviews;
    private Long reviewsReceived;
    private Double myAverageRating;
}