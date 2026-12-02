package com.placify.job.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpsertCompanyRequest(
    @NotBlank(message = "Company name is required")
    @Size(min = 2, max = 180)
    String name,

    @Size(max = 500)
    String logoUrl,

    @NotBlank(message = "Industry is required")
    @Size(max = 120)
    String industry,

    @Size(max = 300)
    String website,

    @NotBlank(message = "Company description is required")
    @Size(max = 2000)
    String description,

    @NotBlank(message = "Contact name is required")
    @Size(max = 140)
    String contactName,

    @NotBlank(message = "Contact email is required")
    @Email
    String contactEmail,

    @Size(max = 32)
    String contactPhone,

    @Size(max = 160)
    String location
) {}
