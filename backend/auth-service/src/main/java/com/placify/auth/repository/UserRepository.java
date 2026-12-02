package com.placify.auth.repository;

import com.placify.auth.model.Role;
import com.placify.auth.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    List<User> findAllByUniversityIdAndRoleOrderByCreatedAtDesc(Long universityId, Role role);
    List<User> findAllByUniversityIdOrderByCreatedAtDesc(Long universityId);
    Optional<User> findByIdAndUniversityId(Long id, Long universityId);
}
