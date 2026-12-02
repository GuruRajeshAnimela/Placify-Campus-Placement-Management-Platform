package com.placify.auth.security;

import com.placify.auth.model.Role;

public record UserPrincipal(
    Long userId,
    String email,
    String fullName,
    Role role,
    Long universityId,
    String universityCode,
    String universityShortName,
    String universityName
) {}
