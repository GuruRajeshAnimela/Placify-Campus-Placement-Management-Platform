package com.placify.job.dto;

import com.placify.job.model.VerificationStatus;
import java.time.LocalDateTime;

public record CompanyDto(
    Long id,
    Long universityId,
    Long recruiterUserId,
    String name,
    String logoUrl,
    String industry,
    String website,
    String description,
    String contactName,
    String contactEmail,
    String contactPhone,
    String location,
    VerificationStatus verificationStatus,
    String verificationNotes,
    LocalDateTime verifiedAt,
    LocalDateTime updatedAt
) {}
