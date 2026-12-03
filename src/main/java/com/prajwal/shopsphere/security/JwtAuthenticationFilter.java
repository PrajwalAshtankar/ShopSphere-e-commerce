
package com.prajwal.shopsphere.security;

import java.io.IOException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.prajwal.shopsphere.service.CustomUserDetailsService;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final Logger logger =
            LoggerFactory.getLogger(JwtAuthenticationFilter.class);

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            CustomUserDetailsService userDetailsService) {

        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String requestURI = request.getRequestURI();

        logger.info("========== JWT FILTER START ==========");
        logger.info("Request URI: {}", requestURI);

        try {

            // 1. Read Authorization header
            String authHeader = request.getHeader("Authorization");

            if (authHeader == null || !authHeader.startsWith("Bearer ")) {

                logger.warn("No Bearer token found for request: {}", requestURI);

                filterChain.doFilter(request, response);
                return;
            }

            // 2. Extract token
            String token = authHeader.substring(7).trim();

            if (token.isEmpty()) {
                logger.warn("Bearer token is empty");
                filterChain.doFilter(request, response);
                return;
            }

           

            // 4. Validate JWT
            if (!jwtService.isTokenValid(token)) {

                logger.warn("JWT token is invalid or expired");

                filterChain.doFilter(request, response);
                return;
            }

            // 5. Extract email from token
            String email = jwtService.extractUsername(token);

            logger.info("JWT username/email: {}", email);

            // 6. Load user details
            UserDetails userDetails =
                    userDetailsService.loadUserByUsername(email);

            // 7. Check whether user is enabled
            if (!userDetails.isEnabled()) {

                logger.warn("User account is disabled: {}", email);

                filterChain.doFilter(request, response);
                return;
            }

            // 8. Create authenticated token
            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(
                            userDetails,
                            null,
                            userDetails.getAuthorities()
                    );

            authentication.setDetails(
                    new WebAuthenticationDetailsSource()
                            .buildDetails(request)
            );

            // 9. Store authentication in SecurityContext
            SecurityContextHolder.getContext()
                    .setAuthentication(authentication);

            logger.info("JWT authentication successful");
            logger.info("Authenticated user: {}", userDetails.getUsername());
            logger.info("User authorities: {}", userDetails.getAuthorities());

        } catch (UsernameNotFoundException exception) {

            SecurityContextHolder.clearContext();

            logger.error("JWT user not found: {}", exception.getMessage());

        } catch (Exception exception) {

            SecurityContextHolder.clearContext();

            logger.error("JWT authentication failed: {}",
                    exception.getMessage(), exception);
        }

        logger.info("========== JWT FILTER END ==========");

        filterChain.doFilter(request, response);
    }
}
