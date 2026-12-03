package com.prajwal.shopsphere.controller;

import java.util.Map;


import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.prajwal.shopsphere.dto.AuthResponse;
import com.prajwal.shopsphere.dto.LoginRequest;
import com.prajwal.shopsphere.dto.RegisterRequest;
import com.prajwal.shopsphere.service.AuthService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<String> register(
            @Valid @RequestBody RegisterRequest request) {

        String message = authService.register(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(message);
    }
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request) {

        AuthResponse response = authService.login(request);

        return ResponseEntity.ok(response);
    }

@GetMapping("/me")
public ResponseEntity<Map<String, Object>> getCurrentUser(
        Authentication authentication) {

    Map<String, Object> userDetails = Map.of(
            "email", authentication.getName(),
            "authorities", authentication.getAuthorities()
    );

    return ResponseEntity.ok(userDetails);
}

}
