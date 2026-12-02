package com.placify.application.repository;

import com.placify.application.model.PlacementResult;
import com.placify.application.model.ResultStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PlacementResultRepository extends JpaRepository<PlacementResult, Long> {
    Optional<PlacementResult> findByApplicationId(Long applicationId);
    List<PlacementResult> findAllByStudentUserIdAndUniversityIdOrderByPublishedAtDesc(Long studentUserId, Long universityId);
    List<PlacementResult> findAllByRecruiterUserIdAndUniversityIdOrderByPublishedAtDesc(Long recruiterUserId, Long universityId);
    List<PlacementResult> findAllByUniversityIdOrderByPublishedAtDesc(Long universityId);
    long countByUniversityIdAndResultStatus(Long universityId, ResultStatus status);
}
