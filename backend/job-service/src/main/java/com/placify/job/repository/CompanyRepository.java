package com.placify.job.repository;

import com.placify.job.model.Company;
import com.placify.job.model.VerificationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CompanyRepository extends JpaRepository<Company, Long> {
    Optional<Company> findByRecruiterUserId(Long recruiterUserId);
    Optional<Company> findByIdAndUniversityId(Long id, Long universityId);
    List<Company> findAllByUniversityIdOrderByCreatedAtDesc(Long universityId);
    List<Company> findAllByUniversityIdAndVerificationStatusOrderByCreatedAtDesc(Long universityId, VerificationStatus status);
    long countByUniversityId(Long universityId);
    long countByUniversityIdAndVerificationStatus(Long universityId, VerificationStatus status);
}
