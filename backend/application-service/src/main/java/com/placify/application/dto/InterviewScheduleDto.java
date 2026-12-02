package com.placify.application.dto;

import com.placify.application.model.InterviewMode;
import com.placify.application.model.InterviewStatus;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public record InterviewScheduleDto(
    Long id,
    Long universityId,
    Long applicationId,
    Long jobId,
    String jobTitle,
    String companyName,
    Long studentUserId,
    String studentName,
    Long recruiterUserId,
    Long stageId,
    String stageName,
    LocalDate interviewDate,
    LocalTime interviewTime,
    InterviewMode mode,
    String venueOrLink,
    String instructions,
    InterviewStatus status,
    LocalDateTime createdAt
) {}
