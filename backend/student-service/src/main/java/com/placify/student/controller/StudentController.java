package com.placify.student.controller;

import com.placify.student.dto.StudentProfileDto;
import com.placify.student.dto.StudentStatsDto;
import com.placify.student.dto.UpdatePlacementRequest;
import com.placify.student.dto.UpdateStudentProfileRequest;
import com.placify.student.model.PlacementStatus;
import com.placify.student.model.Resume;
import com.placify.student.security.UserPrincipal;
import com.placify.student.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<StudentProfileDto> getMyProfile(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(studentService.getOrCreateMyProfile(principal));
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<StudentProfileDto> updateMyProfile(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody UpdateStudentProfileRequest request
    ) {
        return ResponseEntity.ok(studentService.updateMyProfile(principal, request));
    }

    @PostMapping(value = "/me/resume", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<StudentProfileDto> uploadResume(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestParam("file") MultipartFile file
    ) {
        return ResponseEntity.ok(studentService.uploadMyResume(principal, file));
    }

    @GetMapping("/me/resume")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<byte[]> downloadMyResume(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestParam(defaultValue = "false") boolean download
    ) {
        Resume resume = studentService.getResumeForUser(principal, principal.userId());
        String disposition = download ? "attachment" : "inline";
        return ResponseEntity.ok()
            .contentType(MediaType.APPLICATION_PDF)
            .header(HttpHeaders.CONTENT_DISPOSITION, disposition + "; filename=\"" + resume.getFileName() + "\"")
            .body(resume.getFileData());
    }

    @DeleteMapping("/me/resume")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Map<String, String>> deleteMyResume(@AuthenticationPrincipal UserPrincipal principal) {
        studentService.deleteMyResume(principal);
        return ResponseEntity.ok(Map.of("message", "Resume deleted successfully"));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<StudentProfileDto>> listStudents(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String department,
        @RequestParam(required = false) Integer graduationYear,
        @RequestParam(required = false) PlacementStatus placementStatus,
        @RequestParam(required = false) BigDecimal minCgpa
    ) {
        return ResponseEntity.ok(studentService.listUniversityStudents(principal, q, department, graduationYear, placementStatus, minCgpa));
    }

    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<StudentStatsDto> getStats(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(studentService.getStats(principal));
    }

    @GetMapping("/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECRUITER', 'STUDENT')")
    public ResponseEntity<StudentProfileDto> getStudentById(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long userId
    ) {
        return ResponseEntity.ok(studentService.getStudentByUserId(principal, userId));
    }

    @GetMapping("/{userId}/resume")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECRUITER', 'STUDENT')")
    public ResponseEntity<byte[]> downloadStudentResume(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long userId,
        @RequestParam(defaultValue = "false") boolean download
    ) {
        Resume resume = studentService.getResumeForUser(principal, userId);
        String disposition = download ? "attachment" : "inline";
        return ResponseEntity.ok()
            .contentType(MediaType.APPLICATION_PDF)
            .header(HttpHeaders.CONTENT_DISPOSITION, disposition + "; filename=\"" + resume.getFileName() + "\"")
            .body(resume.getFileData());
    }

    @PatchMapping("/{userId}/placement")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECRUITER')")
    public ResponseEntity<StudentProfileDto> updatePlacement(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long userId,
        @Valid @RequestBody UpdatePlacementRequest request
    ) {
        return ResponseEntity.ok(studentService.updatePlacementStatus(principal, userId, request));
    }
}
