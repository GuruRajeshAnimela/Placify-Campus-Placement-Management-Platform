package com.placify.application.service;

import com.placify.application.dto.*;
import com.placify.application.exception.ApiException;
import com.placify.application.model.*;
import com.placify.application.repository.ApplicationRepository;
import com.placify.application.repository.InterviewScheduleRepository;
import com.placify.application.repository.PlacementResultRepository;
import com.placify.application.security.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final InterviewScheduleRepository interviewRepository;
    private final PlacementResultRepository resultRepository;
    private final RemoteServiceClient remoteClient;

    public ApplicationService(
        ApplicationRepository applicationRepository,
        InterviewScheduleRepository interviewRepository,
        PlacementResultRepository resultRepository,
        RemoteServiceClient remoteClient
    ) {
        this.applicationRepository = applicationRepository;
        this.interviewRepository = interviewRepository;
        this.resultRepository = resultRepository;
        this.remoteClient = remoteClient;
    }

    @Transactional
    public ApplicationDto applyToJob(UserPrincipal studentPrincipal, ApplyJobRequest req) {
        if (applicationRepository.existsByJobIdAndStudentUserId(req.jobId(), studentPrincipal.userId())) {
            throw new ApiException(HttpStatus.CONFLICT, "You have already applied to this job");
        }

        RemoteJobDto job = remoteClient.fetchJob(req.jobId());
        if (job == null || !studentPrincipal.universityId().equals(job.universityId())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Job not found in your university");
        }
        if (!"APPROVED".equalsIgnoreCase(job.approvalStatus()) || !"OPEN".equalsIgnoreCase(job.status())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This job opening is not accepting applications");
        }

        RemoteEligibilityDto eligibility = remoteClient.checkEligibility(req.jobId());
        if (eligibility == null || !eligibility.eligible()) {
            String reason = (eligibility != null && eligibility.reasons() != null && !eligibility.reasons().isEmpty())
                ? String.join(" ", eligibility.reasons())
                : "You do not meet the eligibility criteria for this job";
            throw new ApiException(HttpStatus.FORBIDDEN, reason);
        }

        RemoteStudentDto student = remoteClient.fetchMyStudentProfile();
        if (student == null || !student.hasResume()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please upload your PDF resume in My Resume before applying");
        }

        Application app = new Application();
        app.setUniversityId(studentPrincipal.universityId());
        app.setJobId(job.id());
        app.setJobTitle(job.title());
        app.setCompanyId(job.companyId());
        app.setCompanyName(job.companyName());
        app.setRecruiterUserId(job.recruiterUserId());
        app.setStudentUserId(studentPrincipal.userId());
        app.setStudentName(student.fullName());
        app.setStudentEmail(student.email());
        app.setRegistrationNumber(student.registrationNumber());
        app.setDepartment(student.department());
        app.setCgpa(student.cgpa());
        app.setHasResume(student.hasResume());
        app.setStatus(ApplicationStatus.IN_PROGRESS);
        app.setNotes(req.notes() != null ? req.notes().trim() : null);

        List<RemoteJobDto.StageItem> jobStages = job.stages() != null ? job.stages() : List.of();
        List<RemoteJobDto.StageItem> orderedStages = jobStages.stream()
            .sorted(Comparator.comparingInt(s -> s.stageOrder() != null ? s.stageOrder() : 0))
            .toList();

        LocalDateTime now = LocalDateTime.now();
        List<CandidateStageProgress> progressList = new ArrayList<>();
        if (orderedStages.isEmpty()) {
            CandidateStageProgress p = new CandidateStageProgress();
            p.setApplication(app);
            p.setStageOrder(1);
            p.setStageName("Application");
            p.setStageType("APPLICATION");
            p.setStatus(StageProgressStatus.CURRENT);
            progressList.add(p);
            app.setCurrentStageOrder(1);
            app.setCurrentStageName("Application");
        } else {
            boolean hasMultiple = orderedStages.size() > 1;
            for (int i = 0; i < orderedStages.size(); i++) {
                RemoteJobDto.StageItem s = orderedStages.get(i);
                CandidateStageProgress p = new CandidateStageProgress();
                p.setApplication(app);
                p.setStageId(s.id());
                p.setStageOrder(s.stageOrder() != null ? s.stageOrder() : (i + 1));
                p.setStageName(s.stageName());
                p.setStageType(s.stageType());
                p.setScheduledDate(s.scheduledDate());

                if (hasMultiple && i == 0) {
                    p.setStatus(StageProgressStatus.COMPLETED);
                    p.setCompletedAt(now);
                } else if ((hasMultiple && i == 1) || (!hasMultiple && i == 0)) {
                    p.setStatus(StageProgressStatus.CURRENT);
                    app.setCurrentStageId(s.id());
                    app.setCurrentStageOrder(p.getStageOrder());
                    app.setCurrentStageName(s.stageName());
                } else {
                    p.setStatus(StageProgressStatus.UPCOMING);
                }
                progressList.add(p);
            }
        }
        app.setStageProgresses(progressList);
        return toDto(applicationRepository.save(app));
    }

    @Transactional(readOnly = true)
    public List<ApplicationDto> getMyApplications(UserPrincipal student) {
        return applicationRepository.findAllByStudentUserIdAndUniversityIdOrderByAppliedAtDesc(
            student.userId(), student.universityId()
        ).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public ApplicationDto getTracker(UserPrincipal principal, Long applicationId) {
        Application app = applicationRepository.findByIdAndUniversityId(applicationId, principal.universityId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Application not found"));

        if ("STUDENT".equals(principal.role()) && !app.getStudentUserId().equals(principal.userId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only view your own application progress");
        }
        if ("RECRUITER".equals(principal.role()) && !app.getRecruiterUserId().equals(principal.userId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only view applications for your own jobs");
        }
        return toDto(app);
    }

    @Transactional(readOnly = true)
    public List<ApplicationDto> getApplicantsForJob(UserPrincipal principal, Long jobId) {
        List<Application> apps = applicationRepository.findAllByJobIdAndUniversityIdOrderByAppliedAtDesc(
            jobId, principal.universityId()
        );
        if ("RECRUITER".equals(principal.role())) {
            apps = apps.stream().filter(a -> a.getRecruiterUserId().equals(principal.userId())).toList();
        }
        return apps.stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<ApplicationDto> getRecruiterApplications(UserPrincipal recruiter, ApplicationStatus statusFilter) {
        List<Application> apps = applicationRepository.findAllByRecruiterUserIdAndUniversityIdOrderByAppliedAtDesc(
            recruiter.userId(), recruiter.universityId()
        );
        if (statusFilter != null) {
            apps = apps.stream().filter(a -> a.getStatus() == statusFilter).toList();
        }
        return apps.stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<ApplicationDto> getUniversityApplications(UserPrincipal admin, ApplicationStatus statusFilter) {
        List<Application> apps = applicationRepository.findAllByUniversityIdOrderByAppliedAtDesc(admin.universityId());
        if (statusFilter != null) {
            apps = apps.stream().filter(a -> a.getStatus() == statusFilter).toList();
        }
        return apps.stream().map(this::toDto).toList();
    }

    @Transactional
    public ApplicationDto advanceCandidateStage(UserPrincipal recruiter, Long applicationId, AdvanceStageRequest req) {
        Application app = findRecruiterOwnedApplication(recruiter, applicationId);
        if (app.getStatus() == ApplicationStatus.REJECTED || app.getStatus() == ApplicationStatus.SELECTED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot change stage for a finalized application");
        }

        List<CandidateStageProgress> stages = app.getStageProgresses().stream()
            .sorted(Comparator.comparingInt(CandidateStageProgress::getStageOrder))
            .toList();
        if (stages.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No stages configured for this application");
        }

        int currentOrder = app.getCurrentStageOrder() != null ? app.getCurrentStageOrder() : 1;
        int targetOrder = req != null && req.targetStageOrder() != null
            ? req.targetStageOrder()
            : Math.min(currentOrder + 1, stages.get(stages.size() - 1).getStageOrder());

        LocalDateTime now = LocalDateTime.now();
        CandidateStageProgress targetStage = null;
        for (CandidateStageProgress sp : stages) {
            if (sp.getStageOrder() < targetOrder) {
                sp.setStatus(StageProgressStatus.COMPLETED);
                if (sp.getCompletedAt() == null) sp.setCompletedAt(now);
            } else if (sp.getStageOrder() == targetOrder) {
                sp.setStatus(StageProgressStatus.CURRENT);
                if (req != null && req.remarks() != null && !req.remarks().isBlank()) {
                    sp.setRemarks(req.remarks().trim());
                }
                targetStage = sp;
            } else {
                sp.setStatus(StageProgressStatus.UPCOMING);
            }
        }

        if (targetStage == null) {
            targetStage = stages.get(stages.size() - 1);
            targetStage.setStatus(StageProgressStatus.CURRENT);
        }

        app.setCurrentStageId(targetStage.getStageId());
        app.setCurrentStageOrder(targetStage.getStageOrder());
        app.setCurrentStageName(targetStage.getStageName());
        if (req != null && req.status() != null && req.status() != ApplicationStatus.SELECTED && req.status() != ApplicationStatus.REJECTED) {
            app.setStatus(req.status());
        } else {
            app.setStatus(targetStage.getStageOrder() >= 2 ? ApplicationStatus.SHORTLISTED : ApplicationStatus.IN_PROGRESS);
        }

        return toDto(applicationRepository.save(app));
    }

    @Transactional
    public PlacementResultDto publishDecision(UserPrincipal recruiter, Long applicationId, PlacementDecisionRequest req) {
        Application app = findRecruiterOwnedApplication(recruiter, applicationId);
        LocalDateTime now = LocalDateTime.now();

        List<CandidateStageProgress> stages = app.getStageProgresses().stream()
            .sorted(Comparator.comparingInt(CandidateStageProgress::getStageOrder))
            .toList();

        if (req.resultStatus() == ResultStatus.SELECTED) {
            app.setStatus(ApplicationStatus.SELECTED);
            for (CandidateStageProgress sp : stages) {
                sp.setStatus(StageProgressStatus.COMPLETED);
                if (sp.getCompletedAt() == null) sp.setCompletedAt(now);
            }
            if (!stages.isEmpty()) {
                CandidateStageProgress last = stages.get(stages.size() - 1);
                app.setCurrentStageId(last.getStageId());
                app.setCurrentStageOrder(last.getStageOrder());
                app.setCurrentStageName(last.getStageName());
            }
        } else {
            app.setStatus(ApplicationStatus.REJECTED);
            for (CandidateStageProgress sp : stages) {
                if (sp.getStatus() == StageProgressStatus.CURRENT) {
                    sp.setStatus(StageProgressStatus.REJECTED);
                    sp.setCompletedAt(now);
                    if (req.offerNotes() != null && !req.offerNotes().isBlank()) {
                        sp.setRemarks(req.offerNotes().trim());
                    }
                }
            }
        }
        applicationRepository.save(app);

        PlacementResult result = resultRepository.findByApplicationId(app.getId()).orElseGet(PlacementResult::new);
        result.setUniversityId(app.getUniversityId());
        result.setApplicationId(app.getId());
        result.setJobId(app.getJobId());
        result.setJobTitle(app.getJobTitle());
        result.setCompanyId(app.getCompanyId());
        result.setCompanyName(app.getCompanyName());
        result.setRecruiterUserId(app.getRecruiterUserId());
        result.setStudentUserId(app.getStudentUserId());
        result.setStudentName(app.getStudentName());
        result.setRegistrationNumber(app.getRegistrationNumber());
        result.setDepartment(app.getDepartment());
        result.setResultStatus(req.resultStatus());
        result.setPackageLpa(req.packageLpa());
        result.setOfferRole(req.offerRole() != null && !req.offerRole().isBlank() ? req.offerRole().trim() : app.getJobTitle());
        result.setJoiningLocation(req.joiningLocation());
        result.setJoiningDate(req.joiningDate());
        result.setOfferNotes(req.offerNotes());

        PlacementResult savedResult = resultRepository.save(result);

        if (req.resultStatus() == ResultStatus.SELECTED) {
            remoteClient.syncStudentPlacement(app.getStudentUserId(), true, app.getCompanyName(), req.packageLpa());
        }

        return toResultDto(savedResult);
    }

    @Transactional(readOnly = true)
    public List<PlacementResultDto> getMyResults(UserPrincipal student) {
        return resultRepository.findAllByStudentUserIdAndUniversityIdOrderByPublishedAtDesc(
            student.userId(), student.universityId()
        ).stream().map(this::toResultDto).toList();
    }

    @Transactional(readOnly = true)
    public List<PlacementResultDto> getRecruiterResults(UserPrincipal recruiter) {
        return resultRepository.findAllByRecruiterUserIdAndUniversityIdOrderByPublishedAtDesc(
            recruiter.userId(), recruiter.universityId()
        ).stream().map(this::toResultDto).toList();
    }

    @Transactional(readOnly = true)
    public List<PlacementResultDto> getUniversityResults(UserPrincipal admin) {
        return resultRepository.findAllByUniversityIdOrderByPublishedAtDesc(admin.universityId())
            .stream().map(this::toResultDto).toList();
    }

    @Transactional(readOnly = true)
    public ApplicationStatsDto getStats(UserPrincipal principal) {
        Long uniId = principal.universityId();
        List<Application> apps = "RECRUITER".equals(principal.role())
            ? applicationRepository.findAllByRecruiterUserIdAndUniversityIdOrderByAppliedAtDesc(principal.userId(), uniId)
            : applicationRepository.findAllByUniversityIdOrderByAppliedAtDesc(uniId);

        List<PlacementResult> results = "RECRUITER".equals(principal.role())
            ? resultRepository.findAllByRecruiterUserIdAndUniversityIdOrderByPublishedAtDesc(principal.userId(), uniId)
            : resultRepository.findAllByUniversityIdOrderByPublishedAtDesc(uniId);

        long inProgress = apps.stream().filter(a -> a.getStatus() == ApplicationStatus.IN_PROGRESS).count();
        long shortlisted = apps.stream().filter(a -> a.getStatus() == ApplicationStatus.SHORTLISTED).count();
        long selected = apps.stream().filter(a -> a.getStatus() == ApplicationStatus.SELECTED).count();
        long rejected = apps.stream().filter(a -> a.getStatus() == ApplicationStatus.REJECTED).count();

        long interviews = "RECRUITER".equals(principal.role())
            ? interviewRepository.findAllByRecruiterUserIdAndUniversityIdOrderByInterviewDateAscInterviewTimeAsc(principal.userId(), uniId).size()
            : interviewRepository.findAllByUniversityIdOrderByInterviewDateAscInterviewTimeAsc(uniId).size();

        Map<String, Long> companyPlacements = results.stream()
            .filter(r -> r.getResultStatus() == ResultStatus.SELECTED)
            .collect(Collectors.groupingBy(PlacementResult::getCompanyName, TreeMap::new, Collectors.counting()));

        Map<String, Long> deptPlacements = results.stream()
            .filter(r -> r.getResultStatus() == ResultStatus.SELECTED)
            .collect(Collectors.groupingBy(
                r -> Optional.ofNullable(r.getDepartment()).filter(s -> !s.isBlank()).orElse("UNASSIGNED"),
                TreeMap::new,
                Collectors.counting()
            ));

        Map<Long, List<Application>> byJob = apps.stream().collect(Collectors.groupingBy(Application::getJobId));
        Map<Long, List<PlacementResult>> selectedByJob = results.stream()
            .filter(r -> r.getResultStatus() == ResultStatus.SELECTED)
            .collect(Collectors.groupingBy(PlacementResult::getJobId));

        List<ApplicationStatsDto.CompanyDriveSummary> summaries = byJob.entrySet().stream()
            .map(entry -> {
                List<Application> jobApps = entry.getValue();
                Application first = jobApps.get(0);
                long jobShortlisted = jobApps.stream().filter(a -> a.getStatus() == ApplicationStatus.SHORTLISTED).count();
                long jobSelected = jobApps.stream().filter(a -> a.getStatus() == ApplicationStatus.SELECTED).count();
                List<PlacementResult> jobSelResults = selectedByJob.getOrDefault(entry.getKey(), List.of());
                List<BigDecimal> pkgs = jobSelResults.stream()
                    .map(PlacementResult::getPackageLpa)
                    .filter(Objects::nonNull)
                    .toList();
                BigDecimal avgPkg = pkgs.isEmpty() ? null : pkgs.stream()
                    .reduce(BigDecimal.ZERO, BigDecimal::add)
                    .divide(BigDecimal.valueOf(pkgs.size()), 2, RoundingMode.HALF_UP);

                return new ApplicationStatsDto.CompanyDriveSummary(
                    first.getCompanyName(),
                    first.getJobTitle(),
                    jobApps.size(),
                    jobShortlisted,
                    jobSelected,
                    avgPkg
                );
            })
            .toList();

        return new ApplicationStatsDto(
            apps.size(),
            inProgress,
            shortlisted,
            selected,
            rejected,
            interviews,
            companyPlacements,
            deptPlacements,
            summaries
        );
    }

    public Application findRecruiterOwnedApplication(UserPrincipal recruiter, Long applicationId) {
        Application app = applicationRepository.findByIdAndUniversityId(applicationId, recruiter.universityId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Application not found"));
        if (!app.getRecruiterUserId().equals(recruiter.userId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only manage applications for your own job openings");
        }
        return app;
    }

    public ApplicationDto toDto(Application a) {
        List<ApplicationDto.StageProgressDto> stages = a.getStageProgresses().stream()
            .sorted(Comparator.comparingInt(CandidateStageProgress::getStageOrder))
            .map(sp -> new ApplicationDto.StageProgressDto(
                sp.getId(),
                sp.getStageId(),
                sp.getStageOrder(),
                sp.getStageName(),
                sp.getStageType(),
                sp.getStatus(),
                sp.getCompletedAt(),
                sp.getScheduledDate(),
                sp.getInterviewDetails(),
                sp.getRemarks()
            ))
            .toList();

        return new ApplicationDto(
            a.getId(),
            a.getUniversityId(),
            a.getJobId(),
            a.getJobTitle(),
            a.getCompanyId(),
            a.getCompanyName(),
            a.getRecruiterUserId(),
            a.getStudentUserId(),
            a.getStudentName(),
            a.getStudentEmail(),
            a.getRegistrationNumber(),
            a.getDepartment(),
            a.getCgpa(),
            a.isHasResume(),
            a.getCurrentStageId(),
            a.getCurrentStageOrder(),
            a.getCurrentStageName(),
            a.getStatus(),
            a.getNotes(),
            stages,
            a.getAppliedAt(),
            a.getUpdatedAt()
        );
    }

    public PlacementResultDto toResultDto(PlacementResult r) {
        return new PlacementResultDto(
            r.getId(),
            r.getUniversityId(),
            r.getApplicationId(),
            r.getJobId(),
            r.getJobTitle(),
            r.getCompanyId(),
            r.getCompanyName(),
            r.getStudentUserId(),
            r.getStudentName(),
            r.getRegistrationNumber(),
            r.getDepartment(),
            r.getResultStatus(),
            r.getPackageLpa(),
            r.getOfferRole(),
            r.getJoiningLocation(),
            r.getJoiningDate(),
            r.getOfferNotes(),
            r.getPublishedAt()
        );
    }
}
