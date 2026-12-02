package com.placify.auth.dto;

public record AuthResponse(
    String token,
    String tokenType,
    UserDto user
) {}
