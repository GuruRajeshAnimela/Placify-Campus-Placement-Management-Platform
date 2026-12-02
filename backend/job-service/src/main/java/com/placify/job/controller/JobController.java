package com.placify.job.controller;

import com.placify.job.dto.*;
import com.placify.job.model.JobStatus;
import com.placify.job.security.UserPrincipal;
import com.placify.job.service.JobService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    @PostMapping
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<JobDto> createJob(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody SaveJobRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(jobService.createJob(principal, request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<JobDto> updateJob(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long id,
        @Valid @RequestBody SaveJobRequest request
    ) {
        return ResponseEntity.ok(jobService.updateJob(principal, id, request));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<JobDto> updateStatus(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long id,
        @RequestBody Map<String, JobStatus> body
    ) {
        JobStatus status = body.getOrDefault("status", JobStatus.OPEN);
        return ResponseEntity.ok(jobService.updateJobStatus(principal, id, status));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<Map<String, String>> deleteJob(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long id
    ) {
        jobService.deleteJob(principal, id);
        return ResponseEntity.ok(Map.of("message", "Job deleted successfully"));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<List<JobDto>> listMyJobs(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(jobService.listMyJobs(principal));
    }

    @PutMapping("/{id}/stages")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<List<RecruitmentStageDto>> replaceStages(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long id,
        @Valid @RequestBody List<RecruitmentStageDto> stages
    ) {
        return ResponseEntity.ok(jobService.replaceStages(principal, id, stages));
    }

    @GetMapping("/{id}/stages")
    public ResponseEntity<List<RecruitmentStageDto>> getStages(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long id
    ) {
        return ResponseEntity.ok(jobService.getStages(principal, id));
    }

    @GetMapping
    public ResponseEntity<List<JobDto>> listJobs(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String workMode,
        @RequestParam(required = false) String roleType
    ) {
        return ResponseEntity.ok(jobService.listJobsForRole(principal, q, workMode, roleType));
    }

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECRUITER')")
    public ResponseEntity<JobStatsDto> getStats(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(jobService.getStats(principal));
    }

    @GetMapping("/{id}")
    public ResponseEntity<JobDto> getJob(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long id
    ) {
        return ResponseEntity.ok(jobService.getJobById(principal, id));
    }

    @GetMapping("/{id}/eligibility-check")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<EligibilityCheckDto> checkEligibility(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long id
    ) {
        return ResponseEntity.ok(jobService.checkStudentEligibility(principal, id));
    }

    @PatchMapping("/{id}/approval")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<JobDto> approveJob(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long id,
        @Valid @RequestBody VerificationDecisionRequest request
    ) {
        return ResponseEntity.ok(jobService.approveOrRejectJob(principal, id, request));
    }
}
