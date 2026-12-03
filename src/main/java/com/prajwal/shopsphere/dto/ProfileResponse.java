
package com.prajwal.shopsphere.dto;

import java.time.LocalDateTime;

import com.prajwal.shopsphere.entity.Role;

public class ProfileResponse {

    private Long id;
    private String fullName;
    private String email;
    private String mobileNumber;
    private Role role;
    private LocalDateTime createdAt;

    public ProfileResponse() {
    }

    public ProfileResponse(
            Long id,
            String fullName,
            String email,
            String mobileNumber,
            Role role,
            LocalDateTime createdAt) {

        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.mobileNumber = mobileNumber;
        this.role = role;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public String getMobileNumber() {
        return mobileNumber;
    }

    public Role getRole() {
        return role;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
