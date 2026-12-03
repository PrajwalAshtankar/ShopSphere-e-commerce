
package com.prajwal.shopsphere.config;

import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import com.prajwal.shopsphere.security.JwtAuthenticationFilter;
import com.prajwal.shopsphere.service.CustomUserDetailsService;

@Configuration
public class SecurityConfig {

	private final CustomUserDetailsService userDetailsService;
	private final PasswordEncoder passwordEncoder;
	private final JwtAuthenticationFilter jwtAuthenticationFilter;

	public SecurityConfig(CustomUserDetailsService userDetailsService, PasswordEncoder passwordEncoder,
			JwtAuthenticationFilter jwtAuthenticationFilter) {

		this.userDetailsService = userDetailsService;
		this.passwordEncoder = passwordEncoder;
		this.jwtAuthenticationFilter = jwtAuthenticationFilter;
	}

	@Bean
	public AuthenticationProvider authenticationProvider() {

		DaoAuthenticationProvider provider = new DaoAuthenticationProvider(userDetailsService);

		provider.setPasswordEncoder(passwordEncoder);

		return provider;
	}

	@Bean
	public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {

		return configuration.getAuthenticationManager();
	}

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

		http.csrf(csrf -> csrf.disable())

				.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

				.authenticationProvider(authenticationProvider())

				.authorizeHttpRequests(auth -> auth

						// Public authentication and customer pages
						.requestMatchers("/api/auth/register", "/api/auth/login", "/", "/shop", "/product/**",
								"/css/**", "/js/**")
						.permitAll()

						// Public product and category browsing
						.requestMatchers(HttpMethod.GET, "/login", "/register", "/api/products/**",
								"/api/categories/**")
						.permitAll()

						// Admin dashboard and admin pages

						// Admin APIs require ADMIN authentication
						.requestMatchers("/api/admin/**").hasRole("ADMIN")

						// Allow browser to load admin Thymeleaf pages
						// Their data and operations remain protected by the APIs
						.requestMatchers("/admin/**").permitAll()

						// Only ADMIN can create, update or delete products
						.requestMatchers(HttpMethod.POST, "/api/products/**").hasRole("ADMIN")

						.requestMatchers(HttpMethod.PUT, "/api/products/**").hasRole("ADMIN")

						.requestMatchers(HttpMethod.PATCH, "/api/products/**").hasRole("ADMIN")

						.requestMatchers(HttpMethod.DELETE, "/api/products/**").hasRole("ADMIN")

						// Only ADMIN can manage categories
						.requestMatchers(HttpMethod.POST, "/api/categories/**").hasRole("ADMIN")

						.requestMatchers(HttpMethod.PUT, "/api/categories/**").hasRole("ADMIN")

						.requestMatchers(HttpMethod.PATCH, "/api/categories/**").hasRole("ADMIN")

						.requestMatchers(HttpMethod.DELETE, "/api/categories/**").hasRole("ADMIN")
						.requestMatchers("/api/orders/**").hasAuthority("ROLE_CUSTOMER")
						// Logged-in users only
						.requestMatchers("/api/cart", "/api/cart/**")
						.hasAuthority("ROLE_CUSTOMER")
						.requestMatchers("/api/orders/**").hasAuthority("ROLE_CUSTOMER")
						.requestMatchers("/api/profile/**").authenticated()
						.requestMatchers("/uploads/**").permitAll()
						// Keep other existing routes available for now
						.anyRequest().permitAll())

				.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

		return http.build();
	}
	@Bean
	public FilterRegistrationBean<JwtAuthenticationFilter>
	        jwtAuthenticationFilterRegistration(
	                JwtAuthenticationFilter filter) {

	    FilterRegistrationBean<JwtAuthenticationFilter> registration =
	            new FilterRegistrationBean<>(filter);

	    registration.setEnabled(false);

	    return registration;
	}
}
