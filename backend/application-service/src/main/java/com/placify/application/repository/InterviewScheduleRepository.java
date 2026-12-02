package com.placify.application.repository;

import com.placify.application.model.InterviewSchedule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InterviewScheduleRepository extends JpaRepository<InterviewSchedule, Long> {
    Optional<InterviewSchedule> findByIdAndUniversityId(Long id, Long universityId);
    List<InterviewSchedule> findAllByStudentUserIdAndUniversityIdOrderByInterviewDateAscInterviewTimeAsc(
        Long studentUserId, Long universityId
    );
    List<InterviewSchedule> findAllByRecruiterUserIdAndUniversityIdOrderByInterviewDateAscInterviewTimeAsc(
        Long recruiterUserId, Long universityId
    );
    List<InterviewSchedule> findAllByUniversityIdOrderByInterviewDateAscInterviewTimeAsc(Long universityId);
    List<InterviewSchedule> findAllByApplicationIdAndUniversityIdOrderByInterviewDateAscInterviewTimeAsc(
        Long applicationId, Long universityId
    );
}
