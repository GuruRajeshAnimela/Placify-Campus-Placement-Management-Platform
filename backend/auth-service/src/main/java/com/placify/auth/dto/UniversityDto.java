package com.placify.auth.dto;

import java.time.LocalDateTime;

public record UniversityDto(
    Long id,
    String code,
    String name,
    String shortName,
    String logoUrl,
    String domain,
    String location,
    String tagline,
    boolean active,
    LocalDateTime createdAt
) {}
