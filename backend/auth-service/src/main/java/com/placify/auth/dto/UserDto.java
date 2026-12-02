package com.placify.auth.dto;

import com.placify.auth.model.Role;
import java.time.LocalDateTime;

public record UserDto(
    Long id,
    String fullName,
    String email,
    Role role,
    boolean active,
    UniversityDto university,
    LocalDateTime createdAt
) {}
