package com.peerreview.repository;

import com.peerreview.model.Comment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findBySubmissionIdOrderByTimestampAsc(Long submissionId);
}
