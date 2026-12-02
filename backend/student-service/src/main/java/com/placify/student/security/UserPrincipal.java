package com.placify.student.security;

public record UserPrincipal(
    Long userId,
    String email,
    String fullName,
    String role,
    Long universityId,
    String universityCode,
    String universityShortName
) {}
