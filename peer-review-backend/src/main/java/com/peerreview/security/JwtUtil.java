package com.peerreview.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

/**
 * JWT utility class for token generation, validation, and extraction.
 * Uses HMAC-SHA256 algorithm with a secure 256+ bit secret key.
 */
@Component
public class JwtUtil {

    @Value("${jwt.secret:myVerySecureSecretKeyThatIsAtLeast256BitsLongForHMACAlgorithms12345678901234567890}")
    private String secret;

    @Value("${jwt.expiration:86400000}") // 24 hours
    private Long expiration;

    /**
     * Generate a secure signing key from the secret.
     * Ensures the key is at least 256 bits for HMAC-SHA256.
     */
    private SecretKey getSigningKey() {
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        
        // Ensure minimum key length for security
        if (keyBytes.length < 32) { // 256 bits = 32 bytes
            throw new IllegalStateException(
                "JWT secret key must be at least 256 bits (32 bytes) long. Current length: " + 
                (keyBytes.length * 8) + " bits");
        }
        
        return Keys.hmacShaKeyFor(keyBytes);
    }

    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    public Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    private Boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    public String generateToken(UserDetails userDetails) {
        Map<String, Object> claims = new HashMap<>();
        return createToken(claims, userDetails.getUsername());
    }

    public String generateToken(String username, String role) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("role", role);
        return createToken(claims, username);
    }

    private String createToken(Map<String, Object> claims, String subject) {
        return Jwts.builder()
                .claims(claims)
                .subject(subject)
                .issuedAt(new Date(System.currentTimeMillis()))
                .expiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(getSigningKey())
                .compact();
    }

    public Boolean validateToken(String token, UserDetails userDetails) {
        final String username = extractUsername(token);
        return (username.equals(userDetails.getUsername()) && !isTokenExpired(token));
    }

    public Boolean validateToken(String token) {
        try {
            extractAllClaims(token);
            boolean isValid = !isTokenExpired(token);
            System.out.println("JwtUtil - Token validation result: " + isValid);
            return isValid;
        } catch (JwtException | IllegalArgumentException e) {
            System.err.println("JwtUtil - Token validation failed: " + e.getMessage());
            return false;
        }
    }

    public String extractRole(String token) {
        try {
            String role = extractClaim(token, claims -> claims.get("role", String.class));
            System.out.println("JwtUtil - Extracted role from token: " + role);
            return role;
        } catch (Exception e) {
            System.err.println("JwtUtil - Error extracting role: " + e.getMessage());
            return null;
        }
    }
}