package com.placify.student.repository;

import com.placify.student.model.PlacementStatus;
import com.placify.student.model.StudentProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StudentProfileRepository extends JpaRepository<StudentProfile, Long> {
    Optional<StudentProfile> findByUserId(Long userId);
    Optional<StudentProfile> findByUserIdAndUniversityId(Long userId, Long universityId);
    boolean existsByUniversityIdAndRegistrationNumberIgnoreCaseAndUserIdNot(Long universityId, String registrationNumber, Long userId);
    List<StudentProfile> findAllByUniversityIdOrderByUpdatedAtDesc(Long universityId);
    long countByUniversityId(Long universityId);
    long countByUniversityIdAndPlacementStatus(Long universityId, PlacementStatus status);
    long countByUniversityIdAndProfileCompletedTrue(Long universityId);
}
