package com.peerreview.controller;

import com.peerreview.dto.DashboardAnalyticsDTO;
import com.peerreview.service.AnalyticsService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private static final Logger log = LoggerFactory.getLogger(AnalyticsController.class);
    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/admin")
    public ResponseEntity<?> getAdminAnalytics(Authentication auth) {
        try {
            log.info("Fetching admin analytics for user: {}", auth.getName());
            return ResponseEntity.ok(analyticsService.getAdminAnalytics());
        } catch (Exception e) {
            log.error("Error fetching admin analytics", e);
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<?> getStudentAnalytics(@PathVariable Long studentId, Authentication auth) {
        try {
            log.info("Fetching analytics for student ID: {}", studentId);
            return ResponseEntity.ok(analyticsService.getStudentAnalytics(studentId));
        } catch (Exception e) {
            log.error("Error fetching student analytics", e);
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }
}
