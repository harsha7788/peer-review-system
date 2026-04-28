package com.peerreview.controller;

import com.peerreview.dto.UserRequest;
import com.peerreview.model.User;
import com.peerreview.service.UserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST controller for user management operations.
 * Handles user registration and profile management.
 */
@RestController
@RequestMapping("/api/users")
public class UserController {

    private static final Logger log = LoggerFactory.getLogger(UserController.class);
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    /**
     * Register a new user in the system.
     * 
     * @param request User registration details
     * @return Created user entity
     */
    @PostMapping("/register")
    public ResponseEntity<User> registerUser(@RequestBody UserRequest request) {
        log.info("Registering new user with email: {}", request.getEmail());
        User createdUser = userService.register(request);
        log.info("Successfully registered user with ID: {}", createdUser.getId());
        return ResponseEntity.ok(createdUser);
    }
}
