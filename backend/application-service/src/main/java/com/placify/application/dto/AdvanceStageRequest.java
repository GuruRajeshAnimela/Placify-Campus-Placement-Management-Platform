package com.placify.application.dto;

import com.placify.application.model.ApplicationStatus;

public record AdvanceStageRequest(
    Integer targetStageOrder,
    ApplicationStatus status,
    String remarks
) {}
