package com.placify.application.dto;

import java.util.List;

public record RemoteEligibilityDto(
    boolean eligible,
    List<String> reasons
) {}
