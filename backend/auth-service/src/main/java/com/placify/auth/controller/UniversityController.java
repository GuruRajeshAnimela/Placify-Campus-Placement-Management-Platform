package com.placify.auth.controller;

import com.placify.auth.dto.OnboardUniversityRequest;
import com.placify.auth.dto.UniversityDto;
import com.placify.auth.service.UniversityService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/universities")
public class UniversityController {

    private final UniversityService universityService;

    public UniversityController(UniversityService universityService) {
        this.universityService = universityService;
    }

    @GetMapping
    public ResponseEntity<List<UniversityDto>> listActive() {
        return ResponseEntity.ok(universityService.getActiveUniversities());
    }

    @GetMapping("/{code}")
    public ResponseEntity<UniversityDto> getByCode(@PathVariable String code) {
        return ResponseEntity.ok(universityService.getByCode(code));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UniversityDto> onboard(@Valid @RequestBody OnboardUniversityRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(universityService.onboardUniversity(request));
    }
}
