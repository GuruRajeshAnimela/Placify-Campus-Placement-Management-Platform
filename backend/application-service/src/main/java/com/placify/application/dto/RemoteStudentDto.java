package com.placify.application.dto;

import java.math.BigDecimal;

public record RemoteStudentDto(
    Long userId,
    Long universityId,
    String fullName,
    String email,
    String registrationNumber,
    String department,
    Integer graduationYear,
    BigDecimal cgpa,
    Integer activeBacklogs,
    boolean hasResume,
    boolean profileCompleted
) {}
