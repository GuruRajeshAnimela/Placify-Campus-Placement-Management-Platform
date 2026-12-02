package com.placify.job.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import java.math.BigDecimal;

public record EligibilityCriteriaDto(
    @DecimalMin("0.00") @DecimalMax("10.00")
    BigDecimal minCgpa,
    @Min(0)
    Integer maxBacklogs,
    String allowedDepartments,
    String graduationYears,
    String additionalNotes
) {}
