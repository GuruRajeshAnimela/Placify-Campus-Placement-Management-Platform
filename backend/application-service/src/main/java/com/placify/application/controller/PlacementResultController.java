package com.placify.application.controller;

import com.placify.application.dto.PlacementResultDto;
import com.placify.application.security.UserPrincipal;
import com.placify.application.service.ApplicationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/results")
public class PlacementResultController {

    private final ApplicationService applicationService;

    public PlacementResultController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<PlacementResultDto>> getMyResults(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(applicationService.getMyResults(principal));
    }

    @GetMapping("/recruiter")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<List<PlacementResultDto>> getRecruiterResults(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(applicationService.getRecruiterResults(principal));
    }

    @GetMapping("/university")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<PlacementResultDto>> getUniversityResults(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(applicationService.getUniversityResults(principal));
    }
}
