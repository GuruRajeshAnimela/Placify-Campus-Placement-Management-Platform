package com.placify.student.dto;

import com.placify.student.model.PlacementStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record StudentProfileDto(
    Long id,
    Long userId,
    Long universityId,
    String fullName,
    String email,
    String registrationNumber,
    String phone,
    String department,
    String degree,
    Integer graduationYear,
    BigDecimal cgpa,
    Integer activeBacklogs,
    String skills,
    String bio,
    String linkedinUrl,
    String githubUrl,
    PlacementStatus placementStatus,
    String placedCompany,
    BigDecimal placedPackageLpa,
    boolean profileCompleted,
    boolean hasResume,
    String resumeFileName,
    Long resumeFileSize,
    LocalDateTime resumeUploadedAt,
    LocalDateTime updatedAt
) {}
