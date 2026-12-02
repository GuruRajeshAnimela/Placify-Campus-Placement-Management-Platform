package com.placify.job.dto;

import com.placify.job.model.JobStatus;
import com.placify.job.model.RoleType;
import com.placify.job.model.VerificationStatus;
import com.placify.job.model.WorkMode;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record JobDto(
    Long id,
    Long universityId,
    Long companyId,
    String companyName,
    String companyLogoUrl,
    String companyIndustry,
    Long recruiterUserId,
    String title,
    String description,
    RoleType roleType,
    BigDecimal packageLpa,
    String stipend,
    String location,
    WorkMode workMode,
    String requiredSkills,
    LocalDate applicationDeadline,
    Integer openingsCount,
    JobStatus status,
    VerificationStatus approvalStatus,
    String approvalNotes,
    EligibilityCriteriaDto eligibilityCriteria,
    List<RecruitmentStageDto> stages,
    EligibilityCheckDto studentEligibility,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {}
