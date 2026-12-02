package com.placify.job.repository;

import com.placify.job.model.Job;
import com.placify.job.model.JobStatus;
import com.placify.job.model.VerificationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface JobRepository extends JpaRepository<Job, Long> {
    Optional<Job> findByIdAndUniversityId(Long id, Long universityId);
    List<Job> findAllByUniversityIdOrderByCreatedAtDesc(Long universityId);
    List<Job> findAllByUniversityIdAndRecruiterUserIdOrderByCreatedAtDesc(Long universityId, Long recruiterUserId);
    List<Job> findAllByUniversityIdAndApprovalStatusAndStatusOrderByCreatedAtDesc(
        Long universityId, VerificationStatus approvalStatus, JobStatus status
    );
    long countByUniversityId(Long universityId);
    long countByUniversityIdAndApprovalStatusAndStatus(Long universityId, VerificationStatus approvalStatus, JobStatus status);
    long countByUniversityIdAndApprovalStatus(Long universityId, VerificationStatus approvalStatus);
}
