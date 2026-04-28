package com.peerreview.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

/**
 * JWT Authentication Filter for processing JWT tokens in HTTP requests.
 * Validates JWT tokens and sets up Spring Security authentication context.
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;

    /**
     * Constructor for dependency injection.
     * 
     * @param jwtUtil JWT utility service for token operations
     */
    public JwtAuthenticationFilter(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        final String authorizationHeader = request.getHeader("Authorization");
        final String requestURI = request.getRequestURI();
        final String method = request.getMethod();
        
        System.out.println("JWT Filter - Processing request: " + method + " " + requestURI);
        System.out.println("JWT Filter - Authorization header: " + (authorizationHeader != null ? "Present" : "Missing"));

        String username = null;
        String jwt = null;

        if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
            jwt = authorizationHeader.substring(7);
            System.out.println("JWT Filter - Token extracted, length: " + jwt.length());
            try {
                username = jwtUtil.extractUsername(jwt);
                System.out.println("JWT Filter - Username extracted: " + username);
            } catch (Exception e) {
                System.err.println("JWT Filter - Error extracting username: " + e.getMessage());
            }
        } else {
            System.out.println("JWT Filter - No Bearer token found");
        }

        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            if (jwtUtil.validateToken(jwt)) {
                String role = jwtUtil.extractRole(jwt);
                System.out.println("JWT Filter - Role extracted: " + role);
                
                SimpleGrantedAuthority authority = new SimpleGrantedAuthority(role);
                System.out.println("JWT Filter - Authority created: " + authority.getAuthority());
                
                UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                        username, null, Collections.singletonList(authority));
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authToken);
                
                System.out.println("JWT Filter - Authentication set for user: " + username + " with role: " + role);
            } else {
                System.err.println("JWT Filter - Token validation failed");
            }
        } else if (username != null) {
            System.out.println("JWT Filter - Authentication already exists for: " + username);
        }

        filterChain.doFilter(request, response);
    }
}