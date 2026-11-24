package com.unilearn.service;

import com.unilearn.model.Role;
import com.unilearn.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class InstitutionalIdService {

    @Autowired
    private UserRepository userRepository;

    public synchronized String generateNextId(Role role) {
        if (role == Role.ROLE_STUDENT) {
            // HUST Student ID format: 20260001, 20260002...
            long count = userRepository.countByRole(Role.ROLE_STUDENT);
            String id = String.format("2026%04d", count + 1);
            int offset = 1;
            while (userRepository.existsByInstitutionalId(id)) {
                offset++;
                id = String.format("2026%04d", count + offset);
            }
            return id;
        } else if (role == Role.ROLE_TEACHER) {
            // HUST Faculty ID format: GV1001, GV1002...
            long count = userRepository.countByRole(Role.ROLE_TEACHER);
            String id = String.format("GV%04d", 1000 + count + 1);
            int offset = 1;
            while (userRepository.existsByInstitutionalId(id)) {
                offset++;
                id = String.format("GV%04d", 1000 + count + offset);
            }
            return id;
        } else {
            // Administrator ID format: ADM001, ADM002...
            long count = userRepository.countByRole(Role.ROLE_ADMIN);
            String id = String.format("ADM%03d", count + 1);
            int offset = 1;
            while (userRepository.existsByInstitutionalId(id)) {
                offset++;
                id = String.format("ADM%03d", count + offset);
            }
            return id;
        }
    }
}
