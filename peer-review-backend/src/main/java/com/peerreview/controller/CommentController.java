package com.peerreview.controller;

import com.peerreview.dto.CommentRequest;
import com.peerreview.model.Comment;
import com.peerreview.service.CommentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/comments")
public class CommentController {

    private final CommentService commentService;

    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    @PostMapping
    public ResponseEntity<?> add(@RequestBody CommentRequest request) {
        try {
            return ResponseEntity.ok(commentService.add(request));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    @GetMapping("/{submissionId}")
    public ResponseEntity<List<Comment>> getBySubmission(@PathVariable Long submissionId) {
        return ResponseEntity.ok(commentService.getBySubmission(submissionId));
    }
}
