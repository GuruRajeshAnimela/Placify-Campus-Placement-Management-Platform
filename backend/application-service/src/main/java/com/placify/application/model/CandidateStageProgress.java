package com.placify.application.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "candidate_stage_progress",
    indexes = {
        @Index(name = "idx_progress_app_order", columnList = "application_id, stage_order")
    }
)
public class CandidateStageProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "application_id", nullable = false)
    private Application application;

    @Column(name = "stage_id")
    private Long stageId;

    @Column(name = "stage_order", nullable = false)
    private Integer stageOrder;

    @Column(name = "stage_name", nullable = false, length = 120)
    private String stageName;

    @Column(name = "stage_type", length = 32)
    private String stageType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private StageProgressStatus status = StageProgressStatus.UPCOMING;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Column(name = "scheduled_date")
    private LocalDate scheduledDate;

    @Column(name = "interview_details", length = 500)
    private String interviewDetails;

    @Column(length = 500)
    private String remarks;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Application getApplication() { return application; }
    public void setApplication(Application application) { this.application = application; }

    public Long getStageId() { return stageId; }
    public void setStageId(Long stageId) { this.stageId = stageId; }

    public Integer getStageOrder() { return stageOrder; }
    public void setStageOrder(Integer stageOrder) { this.stageOrder = stageOrder; }

    public String getStageName() { return stageName; }
    public void setStageName(String stageName) { this.stageName = stageName; }

    public String getStageType() { return stageType; }
    public void setStageType(String stageType) { this.stageType = stageType; }

    public StageProgressStatus getStatus() { return status; }
    public void setStatus(StageProgressStatus status) { this.status = status; }

    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }

    public LocalDate getScheduledDate() { return scheduledDate; }
    public void setScheduledDate(LocalDate scheduledDate) { this.scheduledDate = scheduledDate; }

    public String getInterviewDetails() { return interviewDetails; }
    public void setInterviewDetails(String interviewDetails) { this.interviewDetails = interviewDetails; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
