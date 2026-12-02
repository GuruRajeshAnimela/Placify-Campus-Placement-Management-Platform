package com.placify.job.dto;

import com.placify.job.model.StageType;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;

public record RecruitmentStageDto(
    Long id,
    Integer stageOrder,
    @NotBlank(message = "Stage name is required")
    String stageName,
    StageType stageType,
    String description,
    LocalDate scheduledDate
) {}
