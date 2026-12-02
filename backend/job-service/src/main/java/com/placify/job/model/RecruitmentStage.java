package com.placify.job.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(
    name = "recruitment_stages",
    indexes = {
        @Index(name = "idx_stage_job_order", columnList = "job_id, stage_order")
    }
)
public class RecruitmentStage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "job_id", nullable = false)
    private Job job;

    @Column(name = "stage_order", nullable = false)
    private Integer stageOrder;

    @Column(name = "stage_name", nullable = false, length = 120)
    private String stageName;

    @Enumerated(EnumType.STRING)
    @Column(name = "stage_type", nullable = false, length = 24)
    private StageType stageType = StageType.OTHER;

    @Column(length = 500)
    private String description;

    @Column(name = "scheduled_date")
    private LocalDate scheduledDate;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Job getJob() { return job; }
    public void setJob(Job job) { this.job = job; }

    public Integer getStageOrder() { return stageOrder; }
    public void setStageOrder(Integer stageOrder) { this.stageOrder = stageOrder; }

    public String getStageName() { return stageName; }
    public void setStageName(String stageName) { this.stageName = stageName; }

    public StageType getStageType() { return stageType; }
    public void setStageType(StageType stageType) { this.stageType = stageType; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public LocalDate getScheduledDate() { return scheduledDate; }
    public void setScheduledDate(LocalDate scheduledDate) { this.scheduledDate = scheduledDate; }
}
