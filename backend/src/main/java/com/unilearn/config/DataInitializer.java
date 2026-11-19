package com.unilearn.config;

import com.unilearn.model.Role;
import com.unilearn.model.User;
import com.unilearn.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder encoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            logger.info("Database empty. Seeding initial academic accounts for testing...");

            // 1. Seed Admin
            User admin = User.builder()
                    .name("Hệ Thống Admin")
                    .email("admin@unilearn.edu")
                    .password(encoder.encode("admin123"))
                    .role(Role.ROLE_ADMIN)
                    .active(true)
                    .build();
            userRepository.save(admin);

            // 2. Seed Teacher
            User teacher = User.builder()
                    .name("TS. Nguyen Van B (Giảng viên)")
                    .email("teacher@unilearn.edu")
                    .password(encoder.encode("password123"))
                    .role(Role.ROLE_TEACHER)
                    .active(true)
                    .build();
            userRepository.save(teacher);

            // 3. Seed Student
            User student = User.builder()
                    .name("Nguyen Van A (Sinh viên)")
                    .email("student@unilearn.edu")
                    .password(encoder.encode("password123"))
                    .role(Role.ROLE_STUDENT)
                    .active(true)
                    .build();
            userRepository.save(student);

            logger.info("Seeded 3 default accounts: admin@unilearn.edu, teacher@unilearn.edu, student@unilearn.edu");
        }
    }
}
