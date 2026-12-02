package com.placify.job.dto;

import java.math.BigDecimal;

public record RemoteStudentProfileDto(
    Long userId,
    Long universityId,
    String fullName,
    String registrationNumber,
    String department,
    Integer graduationYear,
    BigDecimal cgpa,
    Integer activeBacklogs,
    String placementStatus,
    boolean profileCompleted,
    boolean hasResume
) {}
