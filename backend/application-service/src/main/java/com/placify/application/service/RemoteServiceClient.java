package com.placify.application.service;

import com.placify.application.dto.RemoteEligibilityDto;
import com.placify.application.dto.RemoteJobDto;
import com.placify.application.dto.RemoteStudentDto;
import com.placify.application.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@Service
public class RemoteServiceClient {

    private final RestClient studentClient;
    private final RestClient jobClient;

    public RemoteServiceClient(
        RestClient.Builder builder,
        @Value("${app.services.student-url}") String studentUrl,
        @Value("${app.services.job-url}") String jobUrl
    ) {
        this.studentClient = builder.baseUrl(studentUrl).build();
        this.jobClient = builder.baseUrl(jobUrl).build();
    }

    public RemoteStudentDto fetchMyStudentProfile() {
        try {
            return studentClient.get()
                .uri("/api/students/me")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + extractToken())
                .retrieve()
                .body(RemoteStudentDto.class);
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Unable to reach student-service");
        }
    }

    public RemoteJobDto fetchJob(Long jobId) {
        try {
            return jobClient.get()
                .uri("/api/jobs/{id}", jobId)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + extractToken())
                .retrieve()
                .body(RemoteJobDto.class);
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Unable to load job details from job-service");
        }
    }

    public RemoteEligibilityDto checkEligibility(Long jobId) {
        try {
            return jobClient.get()
                .uri("/api/jobs/{id}/eligibility-check", jobId)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + extractToken())
                .retrieve()
                .body(RemoteEligibilityDto.class);
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Unable to check eligibility with job-service");
        }
    }

    public void syncStudentPlacement(Long studentUserId, boolean placed, String companyName, BigDecimal packageLpa) {
        try {
            Map<String, Object> body = new HashMap<>();
            body.put("placementStatus", placed ? "PLACED" : "UNPLACED");
            body.put("placedCompany", companyName);
            body.put("placedPackageLpa", packageLpa);

            studentClient.patch()
                .uri("/api/students/{userId}/placement", studentUserId)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + extractToken())
                .body(body)
                .retrieve()
                .toBodilessEntity();
        } catch (Exception ignored) {
            // Placement result is persisted locally; student-service sync failure should not abort recruiter decision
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
