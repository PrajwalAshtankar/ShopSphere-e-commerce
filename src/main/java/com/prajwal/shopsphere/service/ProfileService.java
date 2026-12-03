
package com.prajwal.shopsphere.service;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import com.prajwal.shopsphere.dto.ProfileRequest;
import com.prajwal.shopsphere.dto.ProfileResponse;
import com.prajwal.shopsphere.entity.User;
import com.prajwal.shopsphere.exception.DuplicateResourceException;
import com.prajwal.shopsphere.exception.ResourceNotFoundException;
import com.prajwal.shopsphere.repository.UserRepository;
import com.prajwal.shopsphere.security.JwtService;

import jakarta.transaction.Transactional;

@Service
public class ProfileService {

    private final UserRepository userRepository;
    private final JwtService jwtService;

    public ProfileService(
            UserRepository userRepository,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.jwtService = jwtService;
    }

    // Get logged-in customer's profile
    public ProfileResponse getMyProfile(String email) {

        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        return convertToResponse(user);
    }

    // Update logged-in customer's profile
    @Transactional
    public ProfileResponse updateMyProfile(
            String currentEmail,
            ProfileRequest request) {

        User user = userRepository.findByEmail(
                currentEmail.trim().toLowerCase())
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        // Only customers can use this profile feature
        if (user.getRole() == null ||
                !user.getRole().name().equals("CUSTOMER")) {

            throw new AccessDeniedException(
                    "Only customers can update their profile");
        }

        String newEmail = request.getEmail().trim().toLowerCase();
        String newMobile = request.getMobileNumber().trim();

        // Check duplicate email excluding current user
        if (userRepository.existsByEmailAndIdNot(
                newEmail, user.getId())) {

            throw new DuplicateResourceException(
                    "Email is already registered");
        }

        // Check duplicate mobile number excluding current user
        if (userRepository.existsByMobileNumberAndIdNot(
                newMobile, user.getId())) {

            throw new DuplicateResourceException(
                    "Mobile number is already registered");
        }

        user.setFullName(request.getFullName().trim());
        user.setEmail(newEmail);
        user.setMobileNumber(newMobile);

        User updatedUser = userRepository.save(user);

        return convertToResponse(updatedUser);
    }

    // Convert User entity into safe response DTO
    private ProfileResponse convertToResponse(User user) {

        return new ProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getMobileNumber(),
                user.getRole(),
                user.getCreatedAt()
        );
    }

}
