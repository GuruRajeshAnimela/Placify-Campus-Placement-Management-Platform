package com.placify.application.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record RemoteJobDto(
    Long id,
    Long universityId,
    Long companyId,
    String companyName,
    Long recruiterUserId,
    String title,
    BigDecimal packageLpa,
    String status,
    String approvalStatus,
    List<StageItem> stages
) {
    public record StageItem(
        Long id,
        Integer stageOrder,
        String stageName,
        String stageType,
        String description,
        LocalDate scheduledDate
    ) {}
}
