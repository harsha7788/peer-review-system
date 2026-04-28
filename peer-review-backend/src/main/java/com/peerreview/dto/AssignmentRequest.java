package com.peerreview.dto;

import lombok.Data;

@Data
public class AssignmentRequest {
    private String title;
    private String description;
    private String deadline; // ISO string from frontend: "2025-12-31T23:59:59" or "2025-12-31T23:59:59.000Z"
}
