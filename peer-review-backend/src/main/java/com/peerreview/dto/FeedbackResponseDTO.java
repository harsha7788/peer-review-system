package com.peerreview.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FeedbackResponseDTO {
    private Long reviewId;
    private Long assignmentId;
    private String assignmentTitle;
    private String submissionContent;
    private String reviewerName;
    private int rating;
    private String comment;
    private LocalDateTime createdAt;
}
