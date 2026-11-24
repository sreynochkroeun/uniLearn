package com.unilearn.repository;

import com.unilearn.model.Role;
import com.unilearn.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends MongoRepository<User, String> {

    Optional<User> findByEmail(String email);

    Boolean existsByEmail(String email);

    Optional<User> findByInstitutionalId(String institutionalId);

    boolean existsByInstitutionalId(String institutionalId);

    List<User> findByRole(Role role);

    long countByRole(Role role);
}
