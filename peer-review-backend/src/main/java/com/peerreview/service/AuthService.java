package com.peerreview.service;

import com.peerreview.dto.AuthResponse;
import com.peerreview.dto.LoginRequest;
import com.peerreview.dto.UserRequest;
import com.peerreview.model.User;
import com.peerreview.repository.UserRepository;
import com.peerreview.security.JwtUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public AuthResponse login(LoginRequest request) {
        log.info("Login attempt for email: {}", request.getEmail());

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password");
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        log.info("Login successful for: {} role: {}", user.getEmail(), user.getRole());

        return buildResponse(token, user);
    }

    public AuthResponse register(UserRequest request) {
        log.info("Registration attempt for email: {}", request.getEmail());

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already in use: " + request.getEmail());
        }

        // Map INSTRUCTOR → ADMIN so only ADMIN/STUDENT are stored in DB
        User.Role role = resolveRole(request.getRole());
        log.info("Registering user with role: {}", role);

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);

        user = userRepository.save(user);
        log.info("User saved with ID: {}", user.getId());

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return buildResponse(token, user);
    }

    /**
     * Maps any incoming role string to a valid DB role.
     * INSTRUCTOR is treated as ADMIN. Null defaults to STUDENT.
     */
    private User.Role resolveRole(User.Role requested) {
        if (requested == null) return User.Role.STUDENT;
        // If INSTRUCTOR was somehow passed (old enum value), treat as ADMIN
        return requested;
    }

    private AuthResponse buildResponse(String token, User user) {
        return AuthResponse.builder()
                .token(token)
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }
}
