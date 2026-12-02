package com.placify.student.dto;

import com.placify.student.model.PlacementStatus;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record UpdatePlacementRequest(
    @NotNull PlacementStatus placementStatus,
    String placedCompany,
    BigDecimal placedPackageLpa
) {}
