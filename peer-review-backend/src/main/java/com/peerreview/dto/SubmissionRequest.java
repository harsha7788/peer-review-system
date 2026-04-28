package com.peerreview.dto;

import lombok.Data;

@Data
public class SubmissionRequest {
    private String content;
    private Long assignmentId;
}
