package com.peerreview.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RatingSummaryDTO {
    
    private Double overallAverageRating;
    private int totalReviewsReceived;
    private List<AssignmentRatingDTO> assignmentRatings;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AssignmentRatingDTO {
        private Long assignmentId;
        private String assignmentTitle;
        private Double averageRating;
        private int reviewCount;
    }
}