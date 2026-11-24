package com.unilearn.service;

import com.unilearn.dto.request.AdminCreateUserRequest;
import com.unilearn.dto.response.AdminStatsResponse;
import com.unilearn.dto.response.UserResponse;
import com.unilearn.exception.AppException;
import com.unilearn.model.Role;
import com.unilearn.model.User;
import com.unilearn.repository.CourseRepository;
import com.unilearn.repository.EnrollmentRepository;
import com.unilearn.repository.UserRepository;
import com.unilearn.security.services.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminUserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private InstitutionalIdService institutionalIdService;

    public List<UserResponse> getAllUsers(String search, Role role) {
        List<User> users = userRepository.findAll();

        return users.stream()
                .filter(u -> role == null || u.getRole() == role)
                .filter(u -> {
                    if (search == null || search.trim().isEmpty()) return true;
                    String s = search.toLowerCase().trim();
                    return (u.getName() != null && u.getName().toLowerCase().contains(s)) ||
                           (u.getEmail() != null && u.getEmail().toLowerCase().contains(s));
                })
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .map(UserResponse::fromUser)
                .collect(Collectors.toList());
    }

    public UserResponse createUser(AdminCreateUserRequest request) {
        String cleanEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(cleanEmail)) {
            throw new AppException("An account with email '" + cleanEmail + "' already exists.");
        }

        String assignedId = institutionalIdService.generateNextId(request.getRole());

        User newUser = User.builder()
                .name(request.getName().trim())
                .email(cleanEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .institutionalId(assignedId)
                .active(true)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        User saved = userRepository.save(newUser);
        return UserResponse.fromUser(saved);
    }

    public UserResponse toggleUserStatus(String userId, UserDetailsImpl currentAdmin) {
        if (currentAdmin.getId().equals(userId)) {
            throw new AppException("Action blocked: You cannot disable your own active administrator account.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException("User not found with id: " + userId));

        user.setActive(!user.isActive());
        user.setUpdatedAt(LocalDateTime.now());
        User saved = userRepository.save(user);
        return UserResponse.fromUser(saved);
    }

    public UserResponse updateUserRole(String userId, Role newRole, UserDetailsImpl currentAdmin) {
        if (currentAdmin.getId().equals(userId) && newRole != Role.ROLE_ADMIN) {
            throw new AppException("Action blocked: You cannot demote your own active administrator account.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException("User not found with id: " + userId));

        user.setRole(newRole);
        user.setUpdatedAt(LocalDateTime.now());
        User saved = userRepository.save(user);
        return UserResponse.fromUser(saved);
    }

    public void deleteUser(String userId, UserDetailsImpl currentAdmin) {
        if (currentAdmin.getId().equals(userId)) {
            throw new AppException("Action blocked: You cannot delete your own administrator account.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException("User not found with id: " + userId));

        userRepository.delete(user);
    }

    public AdminStatsResponse getSystemStats() {
        long totalUsers = userRepository.count();
        long students = userRepository.countByRole(Role.ROLE_STUDENT);
        long teachers = userRepository.countByRole(Role.ROLE_TEACHER);
        long admins = userRepository.countByRole(Role.ROLE_ADMIN);
        long courses = courseRepository.count();
        long enrollments = enrollmentRepository.count();

        return AdminStatsResponse.builder()
                .totalUsers(totalUsers)
                .studentCount(students)
                .teacherCount(teachers)
                .adminCount(admins)
                .courseCount(courses)
                .enrollmentCount(enrollments)
                .build();
    }
}
