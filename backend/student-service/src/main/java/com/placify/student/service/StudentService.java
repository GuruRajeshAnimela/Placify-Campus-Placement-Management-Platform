package com.placify.student.service;

import com.placify.student.dto.StudentProfileDto;
import com.placify.student.dto.StudentStatsDto;
import com.placify.student.dto.UpdatePlacementRequest;
import com.placify.student.dto.UpdateStudentProfileRequest;
import com.placify.student.exception.ApiException;
import com.placify.student.model.PlacementStatus;
import com.placify.student.model.Resume;
import com.placify.student.model.StudentProfile;
import com.placify.student.repository.ResumeRepository;
import com.placify.student.repository.StudentProfileRepository;
import com.placify.student.security.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class StudentService {

    private static final long MAX_RESUME_BYTES = 5L * 1024 * 1024;
    private final StudentProfileRepository profileRepository;
    private final ResumeRepository resumeRepository;

    public StudentService(StudentProfileRepository profileRepository, ResumeRepository resumeRepository) {
        this.profileRepository = profileRepository;
        this.resumeRepository = resumeRepository;
    }

    @Transactional
    public StudentProfileDto getOrCreateMyProfile(UserPrincipal principal) {
        StudentProfile profile = profileRepository.findByUserId(principal.userId())
            .orElseGet(() -> initializeProfile(principal));
        return toDto(profile, resumeRepository.findByUserId(profile.getUserId()).orElse(null));
    }

    @Transactional
    public StudentProfileDto updateMyProfile(UserPrincipal principal, UpdateStudentProfileRequest request) {
        StudentProfile profile = profileRepository.findByUserId(principal.userId())
            .orElseGet(() -> initializeProfile(principal));

        String regNo = request.registrationNumber().trim().toUpperCase();
        if (profileRepository.existsByUniversityIdAndRegistrationNumberIgnoreCaseAndUserIdNot(
            principal.universityId(), regNo, principal.userId()
        )) {
            throw new ApiException(HttpStatus.CONFLICT, "Registration number is already registered in your university");
        }

        profile.setFullName(request.fullName().trim());
        profile.setRegistrationNumber(regNo);
        profile.setPhone(trimOrNull(request.phone()));
        profile.setDepartment(request.department().trim().toUpperCase());
        profile.setDegree(request.degree().trim());
        profile.setGraduationYear(request.graduationYear());
        profile.setCgpa(request.cgpa());
        profile.setActiveBacklogs(request.activeBacklogs());
        profile.setSkills(trimOrNull(request.skills()));
        profile.setBio(trimOrNull(request.bio()));
        profile.setLinkedinUrl(trimOrNull(request.linkedinUrl()));
        profile.setGithubUrl(trimOrNull(request.githubUrl()));
        profile.setProfileCompleted(true);

        StudentProfile saved = profileRepository.save(profile);
        return toDto(saved, resumeRepository.findByUserId(saved.getUserId()).orElse(null));
    }

    @Transactional
    public StudentProfileDto uploadMyResume(UserPrincipal principal, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please select a PDF file to upload");
        }
        if (file.getSize() > MAX_RESUME_BYTES) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Resume PDF must be 5 MB or smaller");
        }

        String originalName = Optional.ofNullable(file.getOriginalFilename()).orElse("resume.pdf").trim();
        String lowerName = originalName.toLowerCase(Locale.ROOT);
        String contentType = Optional.ofNullable(file.getContentType()).orElse("").toLowerCase(Locale.ROOT);

        if (!lowerName.endsWith(".pdf") || (!contentType.isEmpty() && !contentType.contains("pdf"))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only PDF resume files are accepted");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Unable to read uploaded file");
        }

        if (bytes.length < 5 || bytes[0] != '%' || bytes[1] != 'P' || bytes[2] != 'D' || bytes[3] != 'F' || bytes[4] != '-') {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Uploaded file is not a valid PDF document");
        }

        StudentProfile profile = profileRepository.findByUserId(principal.userId())
            .orElseGet(() -> initializeProfile(principal));

        Resume resume = resumeRepository.findByUserId(principal.userId()).orElseGet(Resume::new);
        resume.setUserId(principal.userId());
        resume.setUniversityId(principal.universityId());
        resume.setFileName(originalName.replaceAll("[^a-zA-Z0-9._-]", "_"));
        resume.setContentType("application/pdf");
        resume.setFileSize((long) bytes.length);
        resume.setFileData(bytes);
        Resume savedResume = resumeRepository.save(resume);

        return toDto(profile, savedResume);
    }

    @Transactional(readOnly = true)
    public Resume getResumeForUser(UserPrincipal requester, Long targetUserId) {
        if ("STUDENT".equals(requester.role()) && !requester.userId().equals(targetUserId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Students can only access their own resume");
        }
        return resumeRepository.findByUserIdAndUniversityId(targetUserId, requester.universityId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Resume not found"));
    }

    @Transactional
    public void deleteMyResume(UserPrincipal principal) {
        if (!resumeRepository.existsByUserId(principal.userId())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "No resume found to delete");
        }
        resumeRepository.deleteByUserId(principal.userId());
    }

    @Transactional(readOnly = true)
    public List<StudentProfileDto> listUniversityStudents(
        UserPrincipal requester,
        String query,
        String department,
        Integer graduationYear,
        PlacementStatus placementStatus,
        BigDecimal minCgpa
    ) {
        List<StudentProfile> profiles = profileRepository.findAllByUniversityIdOrderByUpdatedAtDesc(requester.universityId());

        String normalizedQ = query != null ? query.trim().toLowerCase(Locale.ROOT) : "";
        String normalizedDept = department != null ? department.trim().toUpperCase(Locale.ROOT) : "";

        return profiles.stream()
            .filter(p -> normalizedDept.isEmpty() || "ALL".equals(normalizedDept)
                || normalizedDept.equalsIgnoreCase(Optional.ofNullable(p.getDepartment()).orElse("")))
            .filter(p -> graduationYear == null || graduationYear.equals(p.getGraduationYear()))
            .filter(p -> placementStatus == null || placementStatus == p.getPlacementStatus())
            .filter(p -> minCgpa == null || (p.getCgpa() != null && p.getCgpa().compareTo(minCgpa) >= 0))
            .filter(p -> {
                if (normalizedQ.isEmpty()) return true;
                return containsIgnoreCase(p.getFullName(), normalizedQ)
                    || containsIgnoreCase(p.getEmail(), normalizedQ)
                    || containsIgnoreCase(p.getRegistrationNumber(), normalizedQ)
                    || containsIgnoreCase(p.getSkills(), normalizedQ);
            })
            .map(p -> toDto(p, resumeRepository.findByUserId(p.getUserId()).orElse(null)))
            .toList();
    }

    @Transactional(readOnly = true)
    public StudentProfileDto getStudentByUserId(UserPrincipal requester, Long targetUserId) {
        if ("STUDENT".equals(requester.role()) && !requester.userId().equals(targetUserId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Students cannot view other student profiles");
        }
        StudentProfile profile = profileRepository.findByUserIdAndUniversityId(targetUserId, requester.universityId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student profile not found in this university"));
        return toDto(profile, resumeRepository.findByUserId(targetUserId).orElse(null));
    }

    @Transactional
    public StudentProfileDto updatePlacementStatus(UserPrincipal requester, Long targetUserId, UpdatePlacementRequest req) {
        StudentProfile profile = profileRepository.findByUserIdAndUniversityId(targetUserId, requester.universityId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student profile not found in this university"));

        profile.setPlacementStatus(req.placementStatus());
        if (req.placementStatus() == PlacementStatus.PLACED) {
            profile.setPlacedCompany(trimOrNull(req.placedCompany()));
            profile.setPlacedPackageLpa(req.placedPackageLpa());
        } else {
            profile.setPlacedCompany(null);
            profile.setPlacedPackageLpa(null);
        }

        StudentProfile saved = profileRepository.save(profile);
        return toDto(saved, resumeRepository.findByUserId(targetUserId).orElse(null));
    }

    @Transactional(readOnly = true)
    public StudentStatsDto getStats(UserPrincipal adminPrincipal) {
        Long uniId = adminPrincipal.universityId();
        List<StudentProfile> profiles = profileRepository.findAllByUniversityIdOrderByUpdatedAtDesc(uniId);
        long total = profiles.size();
        long placed = profiles.stream().filter(p -> p.getPlacementStatus() == PlacementStatus.PLACED).count();
        long completed = profiles.stream().filter(StudentProfile::isProfileCompleted).count();
        Map<String, Long> deptCounts = profiles.stream()
            .collect(Collectors.groupingBy(
                p -> Optional.ofNullable(p.getDepartment()).filter(s -> !s.isBlank()).orElse("UNASSIGNED"),
                TreeMap::new,
                Collectors.counting()
            ));
        return new StudentStatsDto(total, placed, total - placed, completed, deptCounts);
    }

    private StudentProfile initializeProfile(UserPrincipal principal) {
        StudentProfile profile = new StudentProfile();
        profile.setUserId(principal.userId());
        profile.setUniversityId(principal.universityId());
        profile.setFullName(principal.fullName() != null ? principal.fullName() : "Student");
        profile.setEmail(principal.email());
        profile.setActiveBacklogs(0);
        profile.setPlacementStatus(PlacementStatus.UNPLACED);
        profile.setProfileCompleted(false);
        return profileRepository.save(profile);
    }

    private StudentProfileDto toDto(StudentProfile p, Resume resume) {
        return new StudentProfileDto(
            p.getId(),
            p.getUserId(),
            p.getUniversityId(),
            p.getFullName(),
            p.getEmail(),
            p.getRegistrationNumber(),
            p.getPhone(),
            p.getDepartment(),
            p.getDegree(),
            p.getGraduationYear(),
            p.getCgpa(),
            p.getActiveBacklogs(),
            p.getSkills(),
            p.getBio(),
            p.getLinkedinUrl(),
            p.getGithubUrl(),
            p.getPlacementStatus(),
            p.getPlacedCompany(),
            p.getPlacedPackageLpa(),
            p.isProfileCompleted(),
            resume != null,
            resume != null ? resume.getFileName() : null,
            resume != null ? resume.getFileSize() : null,
            resume != null ? resume.getUploadedAt() : null,
            p.getUpdatedAt()
        );
    }

    private boolean containsIgnoreCase(String value, String needle) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(needle);
    }

    private String trimOrNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
