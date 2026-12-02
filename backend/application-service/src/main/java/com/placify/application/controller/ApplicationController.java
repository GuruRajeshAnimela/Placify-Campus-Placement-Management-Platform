package com.placify.application.controller;

import com.placify.application.dto.*;
import com.placify.application.model.ApplicationStatus;
import com.placify.application.security.UserPrincipal;
import com.placify.application.service.ApplicationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @PostMapping
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApplicationDto> apply(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody ApplyJobRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(applicationService.applyToJob(principal, request));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<ApplicationDto>> getMyApplications(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(applicationService.getMyApplications(principal));
    }

    @GetMapping("/{id}/tracker")
    public ResponseEntity<ApplicationDto> getTracker(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long id
    ) {
        return ResponseEntity.ok(applicationService.getTracker(principal, id));
    }

    @GetMapping("/job/{jobId}")
    @PreAuthorize("hasAnyRole('RECRUITER', 'ADMIN')")
    public ResponseEntity<List<ApplicationDto>> getByJob(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long jobId
    ) {
        return ResponseEntity.ok(applicationService.getApplicantsForJob(principal, jobId));
    }

    @GetMapping("/recruiter")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<List<ApplicationDto>> getRecruiterApps(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestParam(required = false) ApplicationStatus status
    ) {
        return ResponseEntity.ok(applicationService.getRecruiterApplications(principal, status));
    }

    @GetMapping("/university")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ApplicationDto>> getUniversityApps(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestParam(required = false) ApplicationStatus status
    ) {
        return ResponseEntity.ok(applicationService.getUniversityApplications(principal, status));
    }

    @PatchMapping("/{id}/advance")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApplicationDto> advanceStage(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long id,
        @RequestBody(required = false) AdvanceStageRequest request
    ) {
        return ResponseEntity.ok(applicationService.advanceCandidateStage(principal, id, request));
    }

    @PatchMapping("/{id}/decision")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<PlacementResultDto> publishDecision(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long id,
        @Valid @RequestBody PlacementDecisionRequest request
    ) {
        return ResponseEntity.ok(applicationService.publishDecision(principal, id, request));
    }

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECRUITER')")
    public ResponseEntity<ApplicationStatsDto> getStats(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(applicationService.getStats(principal));
    }
}
