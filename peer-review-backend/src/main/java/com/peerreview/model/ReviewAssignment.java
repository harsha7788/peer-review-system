package com.peerreview.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "review_assignments",
    uniqueConstraints = @UniqueConstraint(columnNames = {"reviewer_id", "submission_id"})
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ReviewAssignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewer_id", nullable = false)
    private User reviewer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "submission_id", nullable = false)
    private Submission submission;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status = Status.PENDING;

    public enum Status {
        PENDING, COMPLETED
    }
}
