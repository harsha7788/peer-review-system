package com.peerreview.dto;

import com.peerreview.model.ReviewAssignment;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReviewAssignmentDTO {

    /** ID of the ReviewAssignment row itself */
    private Long id;

    /** ID of the submission being reviewed */
    private Long submissionId;

    /** Full text of the submission */
    private String submissionContent;

    /** Name of the student who made the submission */
    private String submissionStudentName;

    /** ID of the assignment the submission belongs to */
    private Long assignmentId;

    /** Title of the assignment */
    private String assignmentTitle;

    /** Current review status */
    private ReviewAssignment.Status status;
}
