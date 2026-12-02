package com.placify.student.repository;

import com.placify.student.model.Resume;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ResumeRepository extends JpaRepository<Resume, Long> {
    Optional<Resume> findByUserId(Long userId);
    Optional<Resume> findByUserIdAndUniversityId(Long userId, Long universityId);
    boolean existsByUserId(Long userId);
    void deleteByUserId(Long userId);
}
