package com.placify.application.repository;

import com.placify.application.model.Application;
import com.placify.application.model.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    boolean existsByJobIdAndStudentUserId(Long jobId, Long studentUserId);
    Optional<Application> findByIdAndUniversityId(Long id, Long universityId);
    List<Application> findAllByStudentUserIdAndUniversityIdOrderByAppliedAtDesc(Long studentUserId, Long universityId);
    List<Application> findAllByJobIdAndUniversityIdOrderByAppliedAtDesc(Long jobId, Long universityId);
    List<Application> findAllByRecruiterUserIdAndUniversityIdOrderByAppliedAtDesc(Long recruiterUserId, Long universityId);
    List<Application> findAllByUniversityIdOrderByAppliedAtDesc(Long universityId);
    long countByUniversityId(Long universityId);
    long countByUniversityIdAndStatus(Long universityId, ApplicationStatus status);
}
