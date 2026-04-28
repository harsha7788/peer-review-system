package com.peerreview.dto;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.peerreview.model.User;
import lombok.Data;

@Data
public class UserRequest {
    private String name;
    private String email;
    private String password;
    private User.Role role = User.Role.STUDENT;

    /**
     * Custom role setter: maps "INSTRUCTOR" → ADMIN so the frontend
     * role selector works without causing a DB truncation error.
     */
    @JsonCreator(mode = JsonCreator.Mode.PROPERTIES)
    public UserRequest() {}

    public void setRole(String roleStr) {
        if (roleStr == null) {
            this.role = User.Role.STUDENT;
            return;
        }
        switch (roleStr.toUpperCase()) {
            case "INSTRUCTOR":
            case "ADMIN":
                this.role = User.Role.ADMIN;
                break;
            default:
                this.role = User.Role.STUDENT;
        }
    }
}
