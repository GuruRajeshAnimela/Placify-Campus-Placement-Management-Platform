package com.placify.auth.service;

import com.placify.auth.dto.UniversityDto;
import com.placify.auth.dto.UserDto;
import com.placify.auth.model.University;
import com.placify.auth.model.User;

public final class AuthMapper {

    private AuthMapper() {}

    public static UniversityDto toUniversityDto(University u) {
        return new UniversityDto(
            u.getId(),
            u.getCode(),
            u.getName(),
            u.getShortName(),
            u.getLogoUrl(),
            u.getDomain(),
            u.getLocation(),
            u.getTagline(),
            u.isActive(),
            u.getCreatedAt()
        );
    }

    public static UserDto toUserDto(User user) {
        return new UserDto(
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getRole(),
            user.isActive(),
            toUniversityDto(user.getUniversity()),
            user.getCreatedAt()
        );
    }
}
