package com.placify.job.dto;

import java.util.List;

public record EligibilityCheckDto(
    boolean eligible,
    List<String> reasons,
    List<CriterionCheck> checks
) {
    public record CriterionCheck(String label, boolean passed, String detail) {}
}
