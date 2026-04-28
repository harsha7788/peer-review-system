package com.peerreview.constants;

/**
 * Application-wide constants for the peer review system.
 * Contains configuration values, limits, and default settings.
 */
public final class ApplicationConstants {

    // Private constructor to prevent instantiation
    private ApplicationConstants() {
        throw new UnsupportedOperationException("Utility class cannot be instantiated");
    }

    // Review assignment constants
    public static final int MIN_REVIEWERS_PER_SUBMISSION = 2;
    public static final int MAX_REVIEWERS_PER_SUBMISSION = 3;
    public static final int MIN_SUBMISSIONS_FOR_PEER_REVIEW = 2;

    // Rating constants
    public static final int MIN_RATING = 1;
    public static final int MAX_RATING = 5;

    // JWT constants
    public static final long DEFAULT_JWT_EXPIRATION = 86400000L; // 24 hours in milliseconds
    public static final String JWT_SECRET_DEFAULT = "mySecretKey";

    // API endpoints
    public static final String API_BASE_PATH = "/api";
    public static final String AUTH_ENDPOINT = API_BASE_PATH + "/auth";
    public static final String USERS_ENDPOINT = API_BASE_PATH + "/users";
    public static final String ANALYTICS_ENDPOINT = API_BASE_PATH + "/analytics";

    // Error messages
    public static final String USER_NOT_FOUND = "User not found";
    public static final String ASSIGNMENT_NOT_FOUND = "Assignment not found";
    public static final String SUBMISSION_NOT_FOUND = "Submission not found";
    public static final String REVIEW_NOT_FOUND = "Review not found";
    public static final String INVALID_CREDENTIALS = "Invalid email or password";
    public static final String EMAIL_ALREADY_EXISTS = "Email already in use";
    public static final String DUPLICATE_REVIEW = "Review already submitted for this submission";
    public static final String UNAUTHORIZED_REVIEWER = "Reviewer is not assigned to this submission";
    public static final String INVALID_RATING = "Rating must be between 1 and 5";
}