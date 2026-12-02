package com.placify.job.dto;

public record JobStatsDto(
    long totalCompanies,
    long approvedCompanies,
    long pendingCompanies,
    long totalJobs,
    long activeApprovedJobs,
    long pendingApprovalJobs
) {}
