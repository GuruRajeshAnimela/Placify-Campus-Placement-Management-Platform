package com.placify.student.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record UpdateStudentProfileRequest(
    @NotBlank(message = "Full name is required")
    @Size(min = 2, max = 150)
    String fullName,

    @NotBlank(message = "Registration number is required")
    @Size(min = 2, max = 64)
    String registrationNumber,

    @Size(max = 32)
    String phone,

    @NotBlank(message = "Department is required")
    @Size(max = 64)
    String department,

    @NotBlank(message = "Degree is required")
    @Size(max = 64)
    String degree,

    @NotNull(message = "Graduation year is required")
    @Min(value = 2020, message = "Graduation year must be valid")
    @Max(value = 2035, message = "Graduation year must be valid")
    Integer graduationYear,

    @NotNull(message = "CGPA is required")
    @DecimalMin(value = "0.00", message = "CGPA must be at least 0.00")
    @DecimalMax(value = "10.00", message = "CGPA cannot exceed 10.00")
    BigDecimal cgpa,

    @NotNull(message = "Active backlogs count is required")
    @Min(value = 0, message = "Active backlogs cannot be negative")
    @Max(value = 50)
    Integer activeBacklogs,

    @Size(max = 1000)
    String skills,

    @Size(max = 1000)
    String bio,

    @Size(max = 300)
    String linkedinUrl,

    @Size(max = 300)
    String githubUrl
) {}
