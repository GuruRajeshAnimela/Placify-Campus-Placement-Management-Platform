package com.placify.application.dto;

import com.placify.application.model.InterviewMode;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalTime;

public record ScheduleInterviewRequest(
    @NotNull(message = "Application ID is required")
    Long applicationId,
    Long stageId,
    String stageName,
    @NotNull(message = "Interview date is required")
    LocalDate interviewDate,
    @NotNull(message = "Interview time is required")
    LocalTime interviewTime,
    @NotNull(message = "Interview mode is required")
    InterviewMode mode,
    @NotBlank(message = "Venue or meeting link is required")
    String venueOrLink,
    String instructions
) {}
