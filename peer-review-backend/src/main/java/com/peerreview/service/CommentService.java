package com.peerreview.service;

import com.peerreview.dto.CommentRequest;
import com.peerreview.model.Comment;
import com.peerreview.repository.CommentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final UserService userService;
    private final SubmissionService submissionService;

    public CommentService(CommentRepository commentRepository, UserService userService, SubmissionService submissionService) {
        this.commentRepository = commentRepository;
        this.userService = userService;
        this.submissionService = submissionService;
    }

    public Comment add(CommentRequest request) {
        if (request.getContent() == null || request.getContent().isBlank()) {
            throw new IllegalArgumentException("Comment content cannot be empty.");
        }
        Comment comment = Comment.builder()
                .content(request.getContent().trim())
                .user(userService.findById(request.getUserId()))
                .submission(submissionService.findById(request.getSubmissionId()))
                .build();
        return commentRepository.save(comment);
    }

    public List<Comment> getBySubmission(Long submissionId) {
        return commentRepository.findBySubmissionIdOrderByTimestampAsc(submissionId);
    }
}
