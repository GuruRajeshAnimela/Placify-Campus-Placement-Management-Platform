package com.placify.auth.service;

import com.placify.auth.dto.*;
import com.placify.auth.exception.ApiException;
import com.placify.auth.model.Role;
import com.placify.auth.model.University;
import com.placify.auth.model.User;
import com.placify.auth.repository.UniversityRepository;
import com.placify.auth.repository.UserRepository;
import com.placify.auth.security.JwtService;
import com.placify.auth.security.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final UniversityRepository universityRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
        UserRepository userRepository,
        UniversityRepository universityRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.universityRepository = universityRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request, Role role) {
        if (role == Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Admin accounts cannot be self-registered");
        }

        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists");
        }

        University university = universityRepository.findById(request.universityId())
            .filter(University::isActive)
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Selected university is invalid or inactive"));

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(role);
        user.setUniversity(university);
        user.setActive(true);

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved);
        return new AuthResponse(token, "Bearer", AuthMapper.toUserDto(saved));
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        if (!user.isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Your account has been deactivated by your university admin");
        }

        if (!user.getUniversity().isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Your university portal is currently inactive");
        }

        if (request.universityId() != null && !request.universityId().equals(user.getUniversity().getId())) {
            throw new ApiException(
                HttpStatus.FORBIDDEN,
                "This account belongs to " + user.getUniversity().getShortName() + ", not the selected university"
            );
        }

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, "Bearer", AuthMapper.toUserDto(user));
    }

    public UserDto getCurrentUser(UserPrincipal principal) {
        User user = userRepository.findById(principal.userId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        return AuthMapper.toUserDto(user);
    }

    public List<UserDto> listUniversityUsers(UserPrincipal adminPrincipal, Role roleFilter) {
        List<User> users = roleFilter != null
            ? userRepository.findAllByUniversityIdAndRoleOrderByCreatedAtDesc(adminPrincipal.universityId(), roleFilter)
            : userRepository.findAllByUniversityIdOrderByCreatedAtDesc(adminPrincipal.universityId());
        return users.stream().map(AuthMapper::toUserDto).toList();
    }

    @Transactional
    public UserDto updateUserActiveStatus(UserPrincipal adminPrincipal, Long targetUserId, boolean active) {
        User target = userRepository.findByIdAndUniversityId(targetUserId, adminPrincipal.universityId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found in your university"));

        if (target.getId().equals(adminPrincipal.userId()) && !active) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "You cannot deactivate your own admin account");
        }

        target.setActive(active);
        return AuthMapper.toUserDto(userRepository.save(target));
    }
}
