package com.placify.job.controller;

import com.placify.job.dto.SaveUniversityRuleRequest;
import com.placify.job.dto.UniversityEligibilityRuleDto;
import com.placify.job.security.UserPrincipal;
import com.placify.job.service.EligibilityService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/eligibility-rules")
public class EligibilityRuleController {

    private final EligibilityService eligibilityService;

    public EligibilityRuleController(EligibilityService eligibilityService) {
        this.eligibilityService = eligibilityService;
    }

    @GetMapping
    public ResponseEntity<List<UniversityEligibilityRuleDto>> listRules(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(eligibilityService.listRules(principal));
    }

    @PutMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UniversityEligibilityRuleDto> saveRule(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody SaveUniversityRuleRequest request
    ) {
        return ResponseEntity.ok(eligibilityService.saveRule(principal, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteRule(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long id
    ) {
        eligibilityService.deleteRule(principal, id);
        return ResponseEntity.ok(Map.of("message", "Eligibility rule removed"));
    }
}
