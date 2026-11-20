package com.unilearn.controller;

import com.unilearn.dto.request.AdminCreateUserRequest;
import com.unilearn.dto.request.UpdateRoleRequest;
import com.unilearn.dto.response.AdminStatsResponse;
import com.unilearn.dto.response.ApiResponse;
import com.unilearn.dto.response.UserResponse;
import com.unilearn.model.Role;
import com.unilearn.security.services.UserDetailsImpl;
import com.unilearn.service.AdminUserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    private AdminUserService adminUserService;

    // 1. Get system metrics & overview statistics
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<AdminStatsResponse>> getStats() {
        AdminStatsResponse stats = adminUserService.getSystemStats();
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    // 2. Get list of all users with search and role filter
    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getAllUsers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Role role) {
        List<UserResponse> users = adminUserService.getAllUsers(search, role);
        return ResponseEntity.ok(ApiResponse.success(users));
    }

    // 3. Create a new Faculty (Teacher) or Administrator account
    @PostMapping("/users")
    public ResponseEntity<ApiResponse<UserResponse>> createUser(
            @Valid @RequestBody AdminCreateUserRequest request) {
        UserResponse created = adminUserService.createUser(request);
        return ResponseEntity.ok(ApiResponse.success("Account created successfully", created));
    }

    // 4. Toggle user active / inactive status (lock / unlock account)
    @PutMapping("/users/{id}/status")
    public ResponseEntity<ApiResponse<UserResponse>> toggleUserStatus(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetailsImpl currentAdmin) {
        UserResponse updated = adminUserService.toggleUserStatus(id, currentAdmin);
        return ResponseEntity.ok(ApiResponse.success("User account status updated", updated));
    }

    // 5. Promote or change user role
    @PutMapping("/users/{id}/role")
    public ResponseEntity<ApiResponse<UserResponse>> updateUserRole(
            @PathVariable String id,
            @Valid @RequestBody UpdateRoleRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentAdmin) {
        UserResponse updated = adminUserService.updateUserRole(id, request.getRole(), currentAdmin);
        return ResponseEntity.ok(ApiResponse.success("User authority role updated successfully", updated));
    }

    // 6. Delete an account
    @DeleteMapping("/users/{id}")
    public ResponseEntity<ApiResponse<String>> deleteUser(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetailsImpl currentAdmin) {
        adminUserService.deleteUser(id, currentAdmin);
        return ResponseEntity.ok(ApiResponse.success("User account deleted successfully", id));
    }
}
