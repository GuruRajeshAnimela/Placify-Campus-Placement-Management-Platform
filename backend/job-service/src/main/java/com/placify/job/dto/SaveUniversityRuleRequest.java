package com.placify.job.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record SaveUniversityRuleRequest(
    @NotBlank(message = "Department is required (use ALL for university-wide)")
    String department,

    @NotNull @DecimalMin("0.00") @DecimalMax("10.00")
    BigDecimal minCgpa,

    @NotNull @Min(0)
    Integer maxActiveBacklogs,

    boolean allowPlacedStudents
) {}
