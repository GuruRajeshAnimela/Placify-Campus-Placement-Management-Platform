package com.placify.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record OnboardUniversityRequest(
    @NotBlank(message = "University code is required")
    @Size(min = 2, max = 32)
    String code,

    @NotBlank(message = "University full name is required")
    @Size(min = 3, max = 200)
    String name,

    @NotBlank(message = "Short brand name is required")
    @Size(min = 2, max = 64)
    String shortName,

    String logoUrl,
    String domain,
    String location,
    String tagline,

    @NotBlank(message = "Admin full name is required")
    String adminFullName,

    @NotBlank(message = "Admin email is required")
    @Email
    String adminEmail,

    @NotBlank(message = "Admin password is required")
    @Size(min = 6, max = 100)
    String adminPassword
) {}
