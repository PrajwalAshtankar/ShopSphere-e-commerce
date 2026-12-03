
package com.prajwal.shopsphere.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.prajwal.shopsphere.dto.ProfileRequest;
import com.prajwal.shopsphere.dto.ProfileResponse;
import com.prajwal.shopsphere.security.JwtService;
import com.prajwal.shopsphere.service.ProfileService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final ProfileService profileService;
    private final JwtService jwtService;
    private final long jwtExpiration;

    public ProfileController(
            ProfileService profileService,
            JwtService jwtService,
            @Value("${app.jwt.expiration}") long jwtExpiration) {

        this.profileService = profileService;
        this.jwtService = jwtService;
        this.jwtExpiration = jwtExpiration;
    }

    // Get logged-in customer's profile
    @GetMapping
    public ResponseEntity<ProfileResponse> getMyProfile(
            Authentication authentication) {

        ProfileResponse profile =
                profileService.getMyProfile(authentication.getName());

        return ResponseEntity.ok(profile);
    }

    // Update logged-in customer's profile
    @PutMapping
    public ResponseEntity<Map<String, Object>> updateMyProfile(
            Authentication authentication,
            @Valid @RequestBody ProfileRequest request) {

        ProfileResponse updatedProfile =
                profileService.updateMyProfile(
                        authentication.getName(),
                        request
                );

        // Generate a new JWT using the updated email
        String newToken =
                jwtService.generateToken(updatedProfile.getEmail());

        Map<String, Object> response = Map.of(
                "message", "Profile updated successfully",
                "profile", updatedProfile,
                "token", newToken,
                "tokenType", "Bearer",
                "expiresIn", jwtExpiration
        );

        return ResponseEntity.ok(response);
    }
}
