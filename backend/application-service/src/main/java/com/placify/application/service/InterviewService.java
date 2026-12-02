package com.placify.application.service;

import com.placify.application.dto.InterviewScheduleDto;
import com.placify.application.dto.ScheduleInterviewRequest;
import com.placify.application.exception.ApiException;
import com.placify.application.model.*;
import com.placify.application.repository.ApplicationRepository;
import com.placify.application.repository.InterviewScheduleRepository;
import com.placify.application.security.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class InterviewService {

    private final InterviewScheduleRepository interviewRepository;
    private final ApplicationRepository applicationRepository;
    private final ApplicationService applicationService;

    public InterviewService(
        InterviewScheduleRepository interviewRepository,
        ApplicationRepository applicationRepository,
        ApplicationService applicationService
    ) {
        this.interviewRepository = interviewRepository;
        this.applicationRepository = applicationRepository;
        this.applicationService = applicationService;
    }

    @Transactional
    public InterviewScheduleDto scheduleInterview(UserPrincipal recruiter, ScheduleInterviewRequest req) {
        Application app = applicationService.findRecruiterOwnedApplication(recruiter, req.applicationId());

        String resolvedStageName = req.stageName() != null && !req.stageName().isBlank()
            ? req.stageName().trim()
            : (app.getCurrentStageName() != null ? app.getCurrentStageName() : "Interview");

        InterviewSchedule schedule = new InterviewSchedule();
        schedule.setUniversityId(app.getUniversityId());
        schedule.setApplicationId(app.getId());
        schedule.setJobId(app.getJobId());
        schedule.setJobTitle(app.getJobTitle());
        schedule.setCompanyName(app.getCompanyName());
        schedule.setStudentUserId(app.getStudentUserId());
        schedule.setStudentName(app.getStudentName());
        schedule.setRecruiterUserId(recruiter.userId());
        schedule.setStageId(req.stageId() != null ? req.stageId() : app.getCurrentStageId());
        schedule.setStageName(resolvedStageName);
        schedule.setInterviewDate(req.interviewDate());
        schedule.setInterviewTime(req.interviewTime());
        schedule.setMode(req.mode());
        schedule.setVenueOrLink(req.venueOrLink().trim());
        schedule.setInstructions(req.instructions() != null ? req.instructions().trim() : null);
        schedule.setStatus(InterviewStatus.SCHEDULED);

        InterviewSchedule saved = interviewRepository.save(schedule);

        // Reflect scheduled date and details directly onto the student's dynamic progress tracker stage
        String detailText = req.mode().name() + " • " + req.interviewTime() + " • " + req.venueOrLink().trim();
        for (CandidateStageProgress sp : app.getStageProgresses()) {
            boolean matchesId = req.stageId() != null && req.stageId().equals(sp.getStageId());
            boolean matchesName = sp.getStageName().equalsIgnoreCase(resolvedStageName);
            boolean matchesCurrent = sp.getStatus() == StageProgressStatus.CURRENT;
            if (matchesId || matchesName || matchesCurrent) {
                sp.setScheduledDate(req.interviewDate());
                sp.setInterviewDetails(detailText);
                if (matchesId || matchesName) break;
            }
        }
        applicationRepository.save(app);

        return toDto(saved);
    }

    @Transactional
    public InterviewScheduleDto updateStatus(UserPrincipal recruiter, Long interviewId, InterviewStatus status) {
        InterviewSchedule schedule = interviewRepository.findByIdAndUniversityId(interviewId, recruiter.universityId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Interview schedule not found"));
        if (!schedule.getRecruiterUserId().equals(recruiter.userId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only update your own interview schedules");
        }
        schedule.setStatus(status);
        return toDto(interviewRepository.save(schedule));
    }

    @Transactional(readOnly = true)
    public List<InterviewScheduleDto> getMyInterviews(UserPrincipal student) {
        return interviewRepository.findAllByStudentUserIdAndUniversityIdOrderByInterviewDateAscInterviewTimeAsc(
            student.userId(), student.universityId()
        ).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<InterviewScheduleDto> getRecruiterInterviews(UserPrincipal recruiter) {
        return interviewRepository.findAllByRecruiterUserIdAndUniversityIdOrderByInterviewDateAscInterviewTimeAsc(
            recruiter.userId(), recruiter.universityId()
        ).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<InterviewScheduleDto> getUniversityInterviews(UserPrincipal admin) {
        return interviewRepository.findAllByUniversityIdOrderByInterviewDateAscInterviewTimeAsc(admin.universityId())
            .stream().map(this::toDto).toList();
    }

    private InterviewScheduleDto toDto(InterviewSchedule s) {
        return new InterviewScheduleDto(
            s.getId(),
            s.getUniversityId(),
            s.getApplicationId(),
            s.getJobId(),
            s.getJobTitle(),
            s.getCompanyName(),
            s.getStudentUserId(),
            s.getStudentName(),
            s.getRecruiterUserId(),
            s.getStageId(),
            s.getStageName(),
            s.getInterviewDate(),
            s.getInterviewTime(),
            s.getMode(),
            s.getVenueOrLink(),
            s.getInstructions(),
            s.getStatus(),
            s.getCreatedAt()
        );
    }
}
