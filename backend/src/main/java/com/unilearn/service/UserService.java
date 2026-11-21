package com.unilearn.service;

import com.unilearn.dto.request.ChangePasswordRequest;
import com.unilearn.dto.request.UpdateProfileRequest;
import com.unilearn.dto.response.UserResponse;
import com.unilearn.exception.AppException;
import com.unilearn.model.User;
import com.unilearn.repository.UserRepository;
import com.unilearn.security.services.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private com.unilearn.repository.CourseRepository courseRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private FileStorageService fileStorageService;

    public UserResponse getProfile(UserDetailsImpl currentUser) {
        User user = getUser(currentUser.getId());
        return UserResponse.fromUser(user);
    }

    public UserResponse updateProfile(UpdateProfileRequest request, UserDetailsImpl currentUser) {
        User user = getUser(currentUser.getId());
        user.setName(request.getName().trim());
        user.setUpdatedAt(LocalDateTime.now());
        User updated = userRepository.save(user);

        // Cascade name change to all courses assigned to this instructor
        java.util.List<com.unilearn.model.Course> courses = courseRepository.findByTeacherId(user.getId());
        for (com.unilearn.model.Course c : courses) {
            c.setTeacherName(user.getName());
            courseRepository.save(c);
        }

        return UserResponse.fromUser(updated);
    }

    public void changePassword(ChangePasswordRequest request, UserDetailsImpl currentUser) {
        User user = getUser(currentUser.getId());

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new AppException("Current password does not match.");
        }

        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new AppException("New password and confirm password do not match.");
        }

        if (passwordEncoder.matches(request.getNewPassword(), user.getPassword())) {
            throw new AppException("New password cannot be the same as your current password.");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
    }

    public UserResponse uploadAvatar(MultipartFile file, UserDetailsImpl currentUser) {
        User user = getUser(currentUser.getId());

        // Delete old avatar if present
        if (user.getAvatarUrl() != null) {
            fileStorageService.deleteFile(user.getAvatarUrl());
        }

        String avatarUrl = fileStorageService.saveAvatar(file);
        user.setAvatarUrl(avatarUrl);
        user.setUpdatedAt(LocalDateTime.now());
        User updated = userRepository.save(user);
        return UserResponse.fromUser(updated);
    }

    public UserResponse removeAvatar(UserDetailsImpl currentUser) {
        User user = getUser(currentUser.getId());
        if (user.getAvatarUrl() != null) {
            fileStorageService.deleteFile(user.getAvatarUrl());
            user.setAvatarUrl(null);
            user.setUpdatedAt(LocalDateTime.now());
            user = userRepository.save(user);
        }
        return UserResponse.fromUser(user);
    }

    private User getUser(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new AppException("User not found with id: " + userId));
    }
}
