package com.placify.job.controller;

import com.placify.job.dto.CompanyDto;
import com.placify.job.dto.UpsertCompanyRequest;
import com.placify.job.dto.VerificationDecisionRequest;
import com.placify.job.model.VerificationStatus;
import com.placify.job.security.UserPrincipal;
import com.placify.job.service.CompanyService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies")
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<CompanyDto> getMyCompany(@AuthenticationPrincipal UserPrincipal principal) {
        CompanyDto dto = companyService.getMyCompany(principal);
        return dto != null ? ResponseEntity.ok(dto) : ResponseEntity.noContent().build();
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<CompanyDto> upsertMyCompany(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody UpsertCompanyRequest request
    ) {
        return ResponseEntity.ok(companyService.upsertMyCompany(principal, request));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<CompanyDto>> listCompanies(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestParam(required = false) VerificationStatus status
    ) {
        return ResponseEntity.ok(companyService.listCompanies(principal, status));
    }

    @PatchMapping("/{id}/verify")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CompanyDto> verifyCompany(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long id,
        @Valid @RequestBody VerificationDecisionRequest request
    ) {
        return ResponseEntity.ok(companyService.verifyCompany(principal, id, request));
    }
}
