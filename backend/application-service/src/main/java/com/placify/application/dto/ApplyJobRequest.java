package com.placify.application.dto;

import jakarta.validation.constraints.NotNull;

public record ApplyJobRequest(
    @NotNull(message = "Job ID is required")
    Long jobId,
    String notes
) {}
