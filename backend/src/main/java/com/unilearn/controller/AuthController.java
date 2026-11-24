package com.unilearn.controller;

import com.unilearn.dto.request.LoginRequest;
import com.unilearn.dto.request.RegisterRequest;
import com.unilearn.dto.response.ApiResponse;
import com.unilearn.dto.response.JwtResponse;
import com.unilearn.exception.AppException;
import com.unilearn.model.Role;
import com.unilearn.model.User;
import com.unilearn.repository.UserRepository;
import com.unilearn.security.jwt.JwtUtils;
import com.unilearn.security.services.UserDetailsImpl;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder encoder;

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private com.unilearn.service.InstitutionalIdService institutionalIdService;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<JwtResponse>> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        if (!userDetails.isEnabled()) {
            throw new AppException("Account has been deactivated. Please contact administrator.", HttpStatus.FORBIDDEN);
        }

        // Validate that user's actual role matches requested login role
        if (loginRequest.getRole() != null && userDetails.getRole() != loginRequest.getRole()) {
            String roleName = userDetails.getRole().name().replace("ROLE_", "");
            throw new AppException("Access denied: This account has the role '" + roleName + "' and cannot log in through this portal.", HttpStatus.FORBIDDEN);
        }

        String jwt = jwtUtils.generateJwtToken(userDetails);

        JwtResponse response = JwtResponse.builder()
                .token(jwt)
                .id(userDetails.getId())
                .name(userDetails.getName())
                .email(userDetails.getUsername())
                .role(userDetails.getRole())
                .avatarUrl(userDetails.getAvatarUrl())
                .institutionalId(userDetails.getInstitutionalId())
                .build();

        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<JwtResponse>> registerUser(@Valid @RequestBody RegisterRequest signUpRequest) {
        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            throw new AppException("Error: Email is already registered in the system!");
        }

        // Option 1: Public registration is strictly for Students
        // Teachers and Admins must be provisioned by an Administrator
        Role assignedRole = Role.ROLE_STUDENT;
        String studentId = institutionalIdService.generateNextId(assignedRole);

        // Create new user account
        User user = User.builder()
                .name(signUpRequest.getName())
                .email(signUpRequest.getEmail())
                .password(encoder.encode(signUpRequest.getPassword()))
                .role(assignedRole)
                .institutionalId(studentId)
                .active(true)
                .build();

        user = userRepository.save(user);

        // Auto authenticate on registration
        UserDetailsImpl userDetails = UserDetailsImpl.build(user);
        String jwt = jwtUtils.generateJwtToken(userDetails);

        JwtResponse response = JwtResponse.builder()
                .token(jwt)
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .avatarUrl(user.getAvatarUrl())
                .institutionalId(user.getInstitutionalId())
                .build();

        return ResponseEntity.ok(ApiResponse.success("Account registered successfully", response));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<Object>> getCurrentUser(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        if (userDetails == null) {
            throw new AppException("Not authenticated", HttpStatus.UNAUTHORIZED);
        }
        return ResponseEntity.ok(ApiResponse.success(userDetails));
    }
}
