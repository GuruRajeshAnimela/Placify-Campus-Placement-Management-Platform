package com.placify.application.dto;

import com.placify.application.model.ResultStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record PlacementResultDto(
    Long id,
    Long universityId,
    Long applicationId,
    Long jobId,
    String jobTitle,
    Long companyId,
    String companyName,
    Long studentUserId,
    String studentName,
    String registrationNumber,
    String department,
    ResultStatus resultStatus,
    BigDecimal packageLpa,
    String offerRole,
    String joiningLocation,
    LocalDate joiningDate,
    String offerNotes,
    LocalDateTime publishedAt
) {}
