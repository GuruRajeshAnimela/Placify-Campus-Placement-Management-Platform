package com.placify.auth.service;

import com.placify.auth.dto.OnboardUniversityRequest;
import com.placify.auth.dto.UniversityDto;
import com.placify.auth.exception.ApiException;
import com.placify.auth.model.Role;
import com.placify.auth.model.University;
import com.placify.auth.model.User;
import com.placify.auth.repository.UniversityRepository;
import com.placify.auth.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UniversityService {

    private final UniversityRepository universityRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UniversityService(
        UniversityRepository universityRepository,
        UserRepository userRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.universityRepository = universityRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<UniversityDto> getActiveUniversities() {
        return universityRepository.findAllByActiveTrueOrderByNameAsc()
            .stream()
            .map(AuthMapper::toUniversityDto)
            .toList();
    }

    public UniversityDto getByCode(String code) {
        University university = universityRepository.findByCodeIgnoreCase(code.trim())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "University not found"));
        return AuthMapper.toUniversityDto(university);
    }

    @Transactional
    public UniversityDto onboardUniversity(OnboardUniversityRequest request) {
        String code = request.code().trim().toUpperCase();
        if (universityRepository.existsByCodeIgnoreCase(code)) {
            throw new ApiException(HttpStatus.CONFLICT, "University code already exists: " + code);
        }

        String adminEmail = request.adminEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(adminEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "Admin email is already registered: " + adminEmail);
        }

        University uni = new University();
        uni.setCode(code);
        uni.setName(request.name().trim());
        uni.setShortName(request.shortName().trim().toUpperCase());
        uni.setLogoUrl(request.logoUrl());
        uni.setDomain(request.domain());
        uni.setLocation(request.location());
        uni.setTagline(request.tagline());
        uni.setActive(true);

        University savedUni = universityRepository.save(uni);

        User admin = new User();
        admin.setFullName(request.adminFullName().trim());
        admin.setEmail(adminEmail);
        admin.setPasswordHash(passwordEncoder.encode(request.adminPassword()));
        admin.setRole(Role.ADMIN);
        admin.setUniversity(savedUni);
        admin.setActive(true);
        userRepository.save(admin);

        return AuthMapper.toUniversityDto(savedUni);
    }
}
