package com.peerreview.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.ComponentScan;

/**
 * Application configuration class.
 * Ensures proper component scanning and bean configuration.
 */
@Configuration
@ComponentScan(basePackages = "com.peerreview")
public class ApplicationConfig {
    // This class ensures proper component scanning
    // All beans should be automatically detected and configured
}