package com.prajwal.shopsphere.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.prajwal.shopsphere.dto.RegisterRequest;
import com.prajwal.shopsphere.entity.Role;
import com.prajwal.shopsphere.entity.User;
import com.prajwal.shopsphere.exception.DuplicateResourceException;
import com.prajwal.shopsphere.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import com.prajwal.shopsphere.dto.AuthResponse;
import com.prajwal.shopsphere.dto.LoginRequest;
import com.prajwal.shopsphere.security.JwtService;
import jakarta.transaction.Transactional;

@Service
public class AuthService {
	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final AuthenticationManager authenticationManager;
	private final JwtService jwtService;
	private final long jwtExpiration;

	public AuthService(
	        UserRepository userRepository,
	        PasswordEncoder passwordEncoder,
	        AuthenticationManager authenticationManager,
	        JwtService jwtService,
	        @Value("${app.jwt.expiration}") long jwtExpiration) {

	    this.userRepository = userRepository;
	    this.passwordEncoder = passwordEncoder;
	    this.authenticationManager = authenticationManager;
	    this.jwtService = jwtService;
	    this.jwtExpiration = jwtExpiration;
	}

    @Transactional
    public String register(RegisterRequest request) {

        String email = request.getEmail().trim().toLowerCase();

        // Check whether email already exists
        if (userRepository.existsByEmail(email)) {
            throw new DuplicateResourceException(
                    "Email is already registered");
        }

        // Create new user
        User user = new User();

        user.setFullName(request.getFullName().trim());
        user.setEmail(email);

        // Encrypt password
        user.setPassword(
                passwordEncoder.encode(request.getPassword()));

        // Public registration always creates CUSTOMER
        user.setRole(Role.CUSTOMER);
        user.setEnabled(true);

        userRepository.save(user);

        return "Registration successful";
    }

public AuthResponse login(LoginRequest request) {

    String email = request.getEmail().trim().toLowerCase();

    authenticationManager.authenticate(
        new UsernamePasswordAuthenticationToken(
            email,
            request.getPassword()
        )
    );

    String token = jwtService.generateToken(email);

    return new AuthResponse(token, jwtExpiration);
}

}