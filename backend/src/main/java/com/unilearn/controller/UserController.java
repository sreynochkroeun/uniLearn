package com.unilearn.controller;

import com.unilearn.dto.request.ChangePasswordRequest;
import com.unilearn.dto.request.UpdateProfileRequest;
import com.unilearn.dto.response.ApiResponse;
import com.unilearn.dto.response.UserResponse;
import com.unilearn.security.services.UserDetailsImpl;
import com.unilearn.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/user")
public class UserController {

    @Autowired
    private UserService userService;

    // 1. Get current user's profile
    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserResponse>> getProfile(
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        UserResponse response = userService.getProfile(currentUser);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    // 2. Update display name
    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserResponse>> updateProfile(
            @Valid @RequestBody UpdateProfileRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        UserResponse response = userService.updateProfile(request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", response));
    }

    // 3. Change password
    @PutMapping("/password")
    public ResponseEntity<ApiResponse<String>> changePassword(
            @Valid @RequestBody ChangePasswordRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        userService.changePassword(request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Password changed successfully", "OK"));
    }

    // 4. Upload avatar
    @PostMapping("/avatar")
    public ResponseEntity<ApiResponse<UserResponse>> uploadAvatar(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        UserResponse response = userService.uploadAvatar(file, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Avatar updated successfully", response));
    }

    // 5. Remove avatar
    @DeleteMapping("/avatar")
    public ResponseEntity<ApiResponse<UserResponse>> removeAvatar(
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        UserResponse response = userService.removeAvatar(currentUser);
        return ResponseEntity.ok(ApiResponse.success("Avatar removed successfully", response));
    }
}
