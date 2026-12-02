package com.placify.application.dto;

import com.placify.application.model.ApplicationStatus;
import com.placify.application.model.StageProgressStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record ApplicationDto(
    Long id,
    Long universityId,
    Long jobId,
    String jobTitle,
    Long companyId,
    String companyName,
    Long recruiterUserId,
    Long studentUserId,
    String studentName,
    String studentEmail,
    String registrationNumber,
    String department,
    BigDecimal cgpa,
    boolean hasResume,
    Long currentStageId,
    Integer currentStageOrder,
    String currentStageName,
    ApplicationStatus status,
    String notes,
    List<StageProgressDto> stages,
    LocalDateTime appliedAt,
    LocalDateTime updatedAt
) {
    public record StageProgressDto(
        Long id,
        Long stageId,
        Integer stageOrder,
        String stageName,
        String stageType,
        StageProgressStatus status,
        LocalDateTime completedAt,
        LocalDate scheduledDate,
        String interviewDetails,
        String remarks
    ) {}
}
