package com.placify.application.dto;

import com.placify.application.model.ResultStatus;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

public record PlacementDecisionRequest(
    @NotNull(message = "Result status is required")
    ResultStatus resultStatus,
    BigDecimal packageLpa,
    String offerRole,
    String joiningLocation,
    LocalDate joiningDate,
    String offerNotes
) {}
