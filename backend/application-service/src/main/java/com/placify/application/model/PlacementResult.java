package com.placify.application.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "placement_results",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_result_application", columnNames = {"application_id"})
    },
    indexes = {
        @Index(name = "idx_result_university", columnList = "university_id, result_status"),
        @Index(name = "idx_result_student", columnList = "student_user_id")
    }
)
public class PlacementResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "university_id", nullable = false)
    private Long universityId;

    @Column(name = "application_id", nullable = false, unique = true)
    private Long applicationId;

    @Column(name = "job_id", nullable = false)
    private Long jobId;

    @Column(name = "job_title", nullable = false, length = 180)
    private String jobTitle;

    @Column(name = "company_id", nullable = false)
    private Long companyId;

    @Column(name = "company_name", nullable = false, length = 180)
    private String companyName;

    @Column(name = "recruiter_user_id", nullable = false)
    private Long recruiterUserId;

    @Column(name = "student_user_id", nullable = false)
    private Long studentUserId;

    @Column(name = "student_name", nullable = false, length = 150)
    private String studentName;

    @Column(name = "registration_number", length = 64)
    private String registrationNumber;

    @Column(length = 64)
    private String department;

    @Enumerated(EnumType.STRING)
    @Column(name = "result_status", nullable = false, length = 24)
    private ResultStatus resultStatus;

    @Column(name = "package_lpa", precision = 7, scale = 2)
    private BigDecimal packageLpa;

    @Column(name = "offer_role", length = 180)
    private String offerRole;

    @Column(name = "joining_location", length = 160)
    private String joiningLocation;

    @Column(name = "joining_date")
    private LocalDate joiningDate;

    @Column(name = "offer_notes", length = 1000)
    private String offerNotes;

    @Column(name = "published_at", nullable = false)
    private LocalDateTime publishedAt;

    @PrePersist
    @PreUpdate
    protected void onSave() {
        this.publishedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUniversityId() { return universityId; }
    public void setUniversityId(Long universityId) { this.universityId = universityId; }

    public Long getApplicationId() { return applicationId; }
    public void setApplicationId(Long applicationId) { this.applicationId = applicationId; }

    public Long getJobId() { return jobId; }
    public void setJobId(Long jobId) { this.jobId = jobId; }

    public String getJobTitle() { return jobTitle; }
    public void setJobTitle(String jobTitle) { this.jobTitle = jobTitle; }

    public Long getCompanyId() { return companyId; }
    public void setCompanyId(Long companyId) { this.companyId = companyId; }

    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }

    public Long getRecruiterUserId() { return recruiterUserId; }
    public void setRecruiterUserId(Long recruiterUserId) { this.recruiterUserId = recruiterUserId; }

    public Long getStudentUserId() { return studentUserId; }
    public void setStudentUserId(Long studentUserId) { this.studentUserId = studentUserId; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getRegistrationNumber() { return registrationNumber; }
    public void setRegistrationNumber(String registrationNumber) { this.registrationNumber = registrationNumber; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public ResultStatus getResultStatus() { return resultStatus; }
    public void setResultStatus(ResultStatus resultStatus) { this.resultStatus = resultStatus; }

    public BigDecimal getPackageLpa() { return packageLpa; }
    public void setPackageLpa(BigDecimal packageLpa) { this.packageLpa = packageLpa; }

    public String getOfferRole() { return offerRole; }
    public void setOfferRole(String offerRole) { this.offerRole = offerRole; }

    public String getJoiningLocation() { return joiningLocation; }
    public void setJoiningLocation(String joiningLocation) { this.joiningLocation = joiningLocation; }

    public LocalDate getJoiningDate() { return joiningDate; }
    public void setJoiningDate(LocalDate joiningDate) { this.joiningDate = joiningDate; }

    public String getOfferNotes() { return offerNotes; }
    public void setOfferNotes(String offerNotes) { this.offerNotes = offerNotes; }

    public LocalDateTime getPublishedAt() { return publishedAt; }
    public void setPublishedAt(LocalDateTime publishedAt) { this.publishedAt = publishedAt; }
}
