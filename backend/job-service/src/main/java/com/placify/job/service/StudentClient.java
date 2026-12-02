package com.placify.job.service;

import com.placify.job.dto.RemoteStudentProfileDto;
import com.placify.job.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class StudentClient {

    private final RestClient restClient;

    public StudentClient(
        RestClient.Builder builder,
        @Value("${app.services.student-url}") String studentServiceUrl
    ) {
        this.restClient = builder.baseUrl(studentServiceUrl).build();
    }

    public RemoteStudentProfileDto fetchMyStudentProfile() {
        String token = extractToken();
        try {
            return restClient.get()
                .uri("/api/students/me")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                .retrieve()
                .body(RemoteStudentProfileDto.class);
        } catch (Exception ex) {
            throw new ApiException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Unable to verify student profile with student-service"
            );
        }
    }

    private String extractToken() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getCredentials() instanceof String token && !token.isBlank()) {
            return token;
        }
        throw new ApiException(HttpStatus.UNAUTHORIZED, "Missing authentication token");
    }
}
