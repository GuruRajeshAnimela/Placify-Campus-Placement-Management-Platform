package com.placify.job.service;

import com.placify.job.dto.*;
import com.placify.job.exception.ApiException;
import com.placify.job.model.*;
import com.placify.job.repository.CompanyRepository;
import com.placify.job.repository.JobRepository;
import com.placify.job.repository.UniversityEligibilityRuleRepository;
import com.placify.job.security.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final CompanyRepository companyRepository;
    private final UniversityEligibilityRuleRepository ruleRepository;
    private final EligibilityService eligibilityService;
    private final StudentClient studentClient;

    public JobService(
        JobRepository jobRepository,
        CompanyRepository companyRepository,
        UniversityEligibilityRuleRepository ruleRepository,
        EligibilityService eligibilityService,
        StudentClient studentClient
    ) {
        this.jobRepository = jobRepository;
        this.companyRepository = companyRepository;
        this.ruleRepository = ruleRepository;
        this.eligibilityService = eligibilityService;
        this.studentClient = studentClient;
    }

    @Transactional
    public JobDto createJob(UserPrincipal recruiter, SaveJobRequest req) {
        Company company = companyRepository.findByRecruiterUserId(recruiter.userId())
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Please complete your company profile first"));

        if (!company.getUniversityId().equals(recruiter.universityId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Cross-university access denied");
        }
        if (company.getVerificationStatus() != VerificationStatus.APPROVED) {
            throw new ApiException(
                HttpStatus.FORBIDDEN,
                "Your company must be verified by the university admin before posting jobs"
            );
        }

        Job job = new Job();
        job.setUniversityId(recruiter.universityId());
        job.setCompany(company);
        job.setRecruiterUserId(recruiter.userId());
        applyJobFields(job, req);
        job.setStatus(JobStatus.OPEN);
        job.setApprovalStatus(VerificationStatus.PENDING);

        EligibilityCriteria criteria = buildCriteria(req.eligibilityCriteria(), job);
        job.setEligibilityCriteria(criteria);

        List<RecruitmentStage> stages = buildStages(req.stages(), job);
        job.getStages().clear();
        job.getStages().addAll(stages);

        return toDto(jobRepository.save(job), null);
    }

    @Transactional
    public JobDto updateJob(UserPrincipal recruiter, Long jobId, SaveJobRequest req) {
        Job job = findOwnedJob(recruiter, jobId);
        applyJobFields(job, req);

        EligibilityCriteria criteria = job.getEligibilityCriteria();
        if (criteria == null) {
            criteria = new EligibilityCriteria();
            criteria.setJob(job);
        }
        applyCriteriaFields(criteria, req.eligibilityCriteria());
        job.setEligibilityCriteria(criteria);

        if (req.stages() != null && !req.stages().isEmpty()) {
            job.getStages().clear();
            job.getStages().addAll(buildStages(req.stages(), job));
        }

        return toDto(jobRepository.save(job), null);
    }

    @Transactional
    public JobDto updateJobStatus(UserPrincipal recruiter, Long jobId, JobStatus status) {
        Job job = findOwnedJob(recruiter, jobId);
        job.setStatus(status);
        return toDto(jobRepository.save(job), null);
    }

    @Transactional
    public void deleteJob(UserPrincipal recruiter, Long jobId) {
        Job job = findOwnedJob(recruiter, jobId);
        jobRepository.delete(job);
    }

    @Transactional
    public List<RecruitmentStageDto> replaceStages(UserPrincipal recruiter, Long jobId, List<RecruitmentStageDto> stageDtos) {
        if (stageDtos == null || stageDtos.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "A hiring workflow must contain at least one stage");
        }
        Job job = findOwnedJob(recruiter, jobId);
        job.getStages().clear();
        job.getStages().addAll(buildStages(stageDtos, job));
        Job saved = jobRepository.save(job);
        return saved.getStages().stream().map(this::toStageDto).toList();
    }

    @Transactional(readOnly = true)
    public List<RecruitmentStageDto> getStages(UserPrincipal principal, Long jobId) {
        Job job = jobRepository.findByIdAndUniversityId(jobId, principal.universityId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Job not found in this university"));
        return job.getStages().stream().map(this::toStageDto).toList();
    }

    @Transactional(readOnly = true)
    public List<JobDto> listMyJobs(UserPrincipal recruiter) {
        return jobRepository.findAllByUniversityIdAndRecruiterUserIdOrderByCreatedAtDesc(
            recruiter.universityId(), recruiter.userId()
        ).stream().map(j -> toDto(j, null)).toList();
    }

    @Transactional(readOnly = true)
    public List<JobDto> listJobsForRole(UserPrincipal principal, String q, String workMode, String roleType) {
        List<Job> jobs;
        if ("STUDENT".equals(principal.role())) {
            jobs = jobRepository.findAllByUniversityIdAndApprovalStatusAndStatusOrderByCreatedAtDesc(
                principal.universityId(), VerificationStatus.APPROVED, JobStatus.OPEN
            );
        } else {
            jobs = jobRepository.findAllByUniversityIdOrderByCreatedAtDesc(principal.universityId());
        }

        RemoteStudentProfileDto student = null;
        List<UniversityEligibilityRule> uniRules = List.of();
        if ("STUDENT".equals(principal.role())) {
            try {
                student = studentClient.fetchMyStudentProfile();
                uniRules = ruleRepository.findAllByUniversityIdOrderByDepartmentAsc(principal.universityId());
            } catch (Exception ignored) {
                // Handled gracefully per job
            }
        }

        String needle = q != null ? q.trim().toLowerCase(Locale.ROOT) : "";
        final RemoteStudentProfileDto finalStudent = student;
        final List<UniversityEligibilityRule> finalRules = uniRules;

        return jobs.stream()
            .filter(j -> workMode == null || workMode.isBlank() || "ALL".equalsIgnoreCase(workMode)
                || j.getWorkMode().name().equalsIgnoreCase(workMode.trim()))
            .filter(j -> roleType == null || roleType.isBlank() || "ALL".equalsIgnoreCase(roleType)
                || j.getRoleType().name().equalsIgnoreCase(roleType.trim()))
            .filter(j -> {
                if (needle.isEmpty()) return true;
                return contains(j.getTitle(), needle)
                    || contains(j.getCompany().getName(), needle)
                    || contains(j.getLocation(), needle)
                    || contains(j.getRequiredSkills(), needle);
            })
            .map(j -> {
                EligibilityCheckDto check = finalStudent != null
                    ? eligibilityService.evaluate(j, finalStudent, finalRules)
                    : null;
                return toDto(j, check);
            })
            .toList();
    }

    @Transactional(readOnly = true)
    public JobDto getJobById(UserPrincipal principal, Long jobId) {
        Job job = jobRepository.findByIdAndUniversityId(jobId, principal.universityId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Job not found in this university"));

        if ("STUDENT".equals(principal.role()) && job.getApprovalStatus() != VerificationStatus.APPROVED) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Job is not available");
        }

        EligibilityCheckDto check = null;
        if ("STUDENT".equals(principal.role())) {
            RemoteStudentProfileDto student = studentClient.fetchMyStudentProfile();
            List<UniversityEligibilityRule> rules = ruleRepository.findAllByUniversityIdOrderByDepartmentAsc(principal.universityId());
            check = eligibilityService.evaluate(job, student, rules);
        }
        return toDto(job, check);
    }

    @Transactional(readOnly = true)
    public EligibilityCheckDto checkStudentEligibility(UserPrincipal studentPrincipal, Long jobId) {
        Job job = jobRepository.findByIdAndUniversityId(jobId, studentPrincipal.universityId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Job not found in this university"));
        RemoteStudentProfileDto student = studentClient.fetchMyStudentProfile();
        List<UniversityEligibilityRule> rules = ruleRepository.findAllByUniversityIdOrderByDepartmentAsc(studentPrincipal.universityId());
        return eligibilityService.evaluate(job, student, rules);
    }

    @Transactional
    public JobDto approveOrRejectJob(UserPrincipal admin, Long jobId, VerificationDecisionRequest req) {
        Job job = jobRepository.findByIdAndUniversityId(jobId, admin.universityId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Job not found in your university"));
        job.setApprovalStatus(req.status());
        job.setApprovalNotes(trimOrNull(req.notes()));
        job.setApprovedByAdminId(admin.userId());
        job.setApprovedAt(LocalDateTime.now());
        return toDto(jobRepository.save(job), null);
    }

    @Transactional(readOnly = true)
    public JobStatsDto getStats(UserPrincipal principal) {
        Long uniId = principal.universityId();
        return new JobStatsDto(
            companyRepository.countByUniversityId(uniId),
            companyRepository.countByUniversityIdAndVerificationStatus(uniId, VerificationStatus.APPROVED),
            companyRepository.countByUniversityIdAndVerificationStatus(uniId, VerificationStatus.PENDING),
            jobRepository.countByUniversityId(uniId),
            jobRepository.countByUniversityIdAndApprovalStatusAndStatus(uniId, VerificationStatus.APPROVED, JobStatus.OPEN),
            jobRepository.countByUniversityIdAndApprovalStatus(uniId, VerificationStatus.PENDING)
        );
    }

    private Job findOwnedJob(UserPrincipal recruiter, Long jobId) {
        Job job = jobRepository.findByIdAndUniversityId(jobId, recruiter.universityId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Job not found"));
        if (!job.getRecruiterUserId().equals(recruiter.userId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only modify your own job postings");
        }
        return job;
    }

    private void applyJobFields(Job job, SaveJobRequest req) {
        job.setTitle(req.title().trim());
        job.setDescription(req.description().trim());
        job.setRoleType(req.roleType());
        job.setPackageLpa(req.packageLpa());
        job.setStipend(trimOrNull(req.stipend()));
        job.setLocation(req.location().trim());
        job.setWorkMode(req.workMode());
        job.setRequiredSkills(trimOrNull(req.requiredSkills()));
        job.setApplicationDeadline(req.applicationDeadline());
        job.setOpeningsCount(req.openingsCount() != null ? req.openingsCount() : 1);
    }

    private EligibilityCriteria buildCriteria(EligibilityCriteriaDto dto, Job job) {
        EligibilityCriteria criteria = new EligibilityCriteria();
        criteria.setJob(job);
        applyCriteriaFields(criteria, dto);
        return criteria;
    }

    private void applyCriteriaFields(EligibilityCriteria criteria, EligibilityCriteriaDto dto) {
        if (dto == null) {
            criteria.setMinCgpa(BigDecimal.ZERO);
            criteria.setMaxBacklogs(0);
            criteria.setAllowedDepartments("ALL");
            criteria.setGraduationYears("ALL");
            return;
        }
        criteria.setMinCgpa(dto.minCgpa() != null ? dto.minCgpa() : BigDecimal.ZERO);
        criteria.setMaxBacklogs(dto.maxBacklogs() != null ? dto.maxBacklogs() : 0);
        criteria.setAllowedDepartments(
            dto.allowedDepartments() != null && !dto.allowedDepartments().isBlank()
                ? dto.allowedDepartments().trim().toUpperCase(Locale.ROOT)
                : "ALL"
        );
        criteria.setGraduationYears(
            dto.graduationYears() != null && !dto.graduationYears().isBlank()
                ? dto.graduationYears().trim()
                : "ALL"
        );
        criteria.setAdditionalNotes(trimOrNull(dto.additionalNotes()));
    }

    private List<RecruitmentStage> buildStages(List<RecruitmentStageDto> stageDtos, Job job) {
        if (stageDtos == null || stageDtos.isEmpty()) {
            return List.of(
                createStage(job, 1, "Application", StageType.APPLICATION, "Initial application and resume screening", null),
                createStage(job, 2, "Online Assessment", StageType.ASSESSMENT, "Aptitude and coding evaluation", null),
                createStage(job, 3, "Technical Interview", StageType.INTERVIEW, "Core technical & problem-solving round", null),
                createStage(job, 4, "HR Interview", StageType.INTERVIEW, "Culture fit and compensation discussion", null),
                createStage(job, 5, "Offer", StageType.OFFER, "Final selection and offer rollout", null)
            );
        }
        List<RecruitmentStage> stages = new ArrayList<>();
        int order = 1;
        for (RecruitmentStageDto dto : stageDtos) {
            stages.add(createStage(
                job,
                order++,
                dto.stageName().trim(),
                dto.stageType() != null ? dto.stageType() : inferStageType(dto.stageName(), order - 1),
                trimOrNull(dto.description()),
                dto.scheduledDate()
            ));
        }
        return stages;
    }

    private StageType inferStageType(String name, int order) {
        String lower = name.toLowerCase(Locale.ROOT);
        if (order == 1 && lower.contains("app")) return StageType.APPLICATION;
        if (lower.contains("offer")) return StageType.OFFER;
        if (lower.contains("assess") || lower.contains("test") || lower.contains("aptitude") || lower.contains("coding")) {
            return StageType.ASSESSMENT;
        }
        if (lower.contains("interview") || lower.contains("hr") || lower.contains("tech")) {
            return StageType.INTERVIEW;
        }
        return StageType.OTHER;
    }

    private RecruitmentStage createStage(
        Job job, int order, String name, StageType type, String description, java.time.LocalDate scheduledDate
    ) {
        RecruitmentStage stage = new RecruitmentStage();
        stage.setJob(job);
        stage.setStageOrder(order);
        stage.setStageName(name);
        stage.setStageType(type);
        stage.setDescription(description);
        stage.setScheduledDate(scheduledDate);
        return stage;
    }

    private JobDto toDto(Job j, EligibilityCheckDto check) {
        EligibilityCriteria c = j.getEligibilityCriteria();
        EligibilityCriteriaDto criteriaDto = c == null ? null : new EligibilityCriteriaDto(
            c.getMinCgpa(), c.getMaxBacklogs(), c.getAllowedDepartments(), c.getGraduationYears(), c.getAdditionalNotes()
        );
        List<RecruitmentStageDto> stageDtos = j.getStages().stream()
            .sorted(Comparator.comparingInt(RecruitmentStage::getStageOrder))
            .map(this::toStageDto)
            .toList();

        return new JobDto(
            j.getId(),
            j.getUniversityId(),
            j.getCompany().getId(),
            j.getCompany().getName(),
            j.getCompany().getLogoUrl(),
            j.getCompany().getIndustry(),
            j.getRecruiterUserId(),
            j.getTitle(),
            j.getDescription(),
            j.getRoleType(),
            j.getPackageLpa(),
            j.getStipend(),
            j.getLocation(),
            j.getWorkMode(),
            j.getRequiredSkills(),
            j.getApplicationDeadline(),
            j.getOpeningsCount(),
            j.getStatus(),
            j.getApprovalStatus(),
            j.getApprovalNotes(),
            criteriaDto,
            stageDtos,
            check,
            j.getCreatedAt(),
            j.getUpdatedAt()
        );
    }

    private RecruitmentStageDto toStageDto(RecruitmentStage s) {
        return new RecruitmentStageDto(
            s.getId(),
            s.getStageOrder(),
            s.getStageName(),
            s.getStageType(),
            s.getDescription(),
            s.getScheduledDate()
        );
    }

    private boolean contains(String source, String needle) {
        return source != null && source.toLowerCase(Locale.ROOT).contains(needle);
    }

    private String trimOrNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
