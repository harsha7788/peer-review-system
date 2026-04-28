package com.peerreview.service;

import com.peerreview.model.User;
import com.peerreview.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class DataInitializationService implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializationService.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    public DataInitializationService(UserRepository userRepository, PasswordEncoder passwordEncoder, org.springframework.jdbc.core.JdbcTemplate jdbcTemplate) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) {
        try {
            jdbcTemplate.execute("ALTER TABLE users MODIFY role VARCHAR(20)");
            log.info("Successfully altered users table role column to VARCHAR(20)");
        } catch (Exception e) {
            log.error("Failed to alter users table: " + e.getMessage());
        }

        createIfAbsent("admin@test.com",  "Test Admin",   "password123", User.Role.ADMIN);
        createIfAbsent("student@test.com","Test Student", "password123", User.Role.STUDENT);
    }

    private void createIfAbsent(String email, String name, String password, User.Role role) {
        if (!userRepository.existsByEmail(email)) {
            User user = new User();
            user.setName(name);
            user.setEmail(email);
            user.setPassword(passwordEncoder.encode(password));
            user.setRole(role);
            userRepository.save(user);
            log.info("Created demo user: {} / {} ({})", email, password, role);
        }
    }
}
