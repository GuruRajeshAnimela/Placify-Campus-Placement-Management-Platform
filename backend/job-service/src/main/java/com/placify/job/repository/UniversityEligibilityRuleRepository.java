package com.placify.job.repository;

import com.placify.job.model.UniversityEligibilityRule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UniversityEligibilityRuleRepository extends JpaRepository<UniversityEligibilityRule, Long> {
    List<UniversityEligibilityRule> findAllByUniversityIdOrderByDepartmentAsc(Long universityId);
    Optional<UniversityEligibilityRule> findByUniversityIdAndDepartmentIgnoreCase(Long universityId, String department);
    Optional<UniversityEligibilityRule> findByIdAndUniversityId(Long id, Long universityId);
}
