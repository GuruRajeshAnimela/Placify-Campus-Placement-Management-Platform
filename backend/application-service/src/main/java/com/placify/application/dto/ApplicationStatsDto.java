package com.placify.application.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record ApplicationStatsDto(
    long totalApplications,
    long inProgressCount,
    long shortlistedCount,
    long selectedCount,
    long rejectedCount,
    long scheduledInterviewsCount,
    Map<String, Long> companyPlacements,
    Map<String, Long> departmentPlacements,
    List<CompanyDriveSummary> driveSummaries
) {
    public record CompanyDriveSummary(
        String companyName,
        String jobTitle,
        long applicants,
        long shortlisted,
        long selected,
        BigDecimal avgPackageLpa
    ) {}
}
