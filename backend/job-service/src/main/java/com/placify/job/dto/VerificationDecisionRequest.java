package com.placify.job.dto;

import com.placify.job.model.VerificationStatus;
import jakarta.validation.constraints.NotNull;

public record VerificationDecisionRequest(
    @NotNull(message = "Decision status is required")
    VerificationStatus status,
    String notes
) {}
