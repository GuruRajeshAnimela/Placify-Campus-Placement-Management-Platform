package com.placify.application.controller;

import com.placify.application.dto.InterviewScheduleDto;
import com.placify.application.dto.ScheduleInterviewRequest;
import com.placify.application.model.InterviewStatus;
import com.placify.application.security.UserPrincipal;
import com.placify.application.service.InterviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/interviews")
public class InterviewController {

    private final InterviewService interviewService;

    public InterviewController(InterviewService interviewService) {
        this.interviewService = interviewService;
    }

    @PostMapping
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<InterviewScheduleDto> schedule(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody ScheduleInterviewRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(interviewService.scheduleInterview(principal, request));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<InterviewScheduleDto> updateStatus(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long id,
        @RequestBody Map<String, InterviewStatus> body
    ) {
        InterviewStatus status = body.getOrDefault("status", InterviewStatus.COMPLETED);
        return ResponseEntity.ok(interviewService.updateStatus(principal, id, status));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<InterviewScheduleDto>> getMyInterviews(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(interviewService.getMyInterviews(principal));
    }

    @GetMapping("/recruiter")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<List<InterviewScheduleDto>> getRecruiterInterviews(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(interviewService.getRecruiterInterviews(principal));
    }

    @GetMapping("/university")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<InterviewScheduleDto>> getUniversityInterviews(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(interviewService.getUniversityInterviews(principal));
    }
}
