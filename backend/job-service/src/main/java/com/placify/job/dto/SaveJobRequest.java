package com.placify.job.dto;

import com.placify.job.model.RoleType;
import com.placify.job.model.WorkMode;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record SaveJobRequest(
    @NotBlank(message = "Job title is required")
    @Size(min = 2, max = 180)
    String title,

    @NotBlank(message = "Job description is required")
    @Size(max = 4000)
    String description,

    @NotNull(message = "Role type is required")
    RoleType roleType,

    @DecimalMin("0.00")
    BigDecimal packageLpa,

    String stipend,

    @NotBlank(message = "Job location is required")
    String location,

    @NotNull(message = "Work mode is required")
    WorkMode workMode,

    String requiredSkills,
    LocalDate applicationDeadline,

    @Min(1)
    Integer openingsCount,

    @Valid
    EligibilityCriteriaDto eligibilityCriteria,

    @Valid
    List<RecruitmentStageDto> stages
) {}
