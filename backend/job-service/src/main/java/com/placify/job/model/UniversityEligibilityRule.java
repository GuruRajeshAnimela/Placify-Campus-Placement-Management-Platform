package com.placify.job.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "university_eligibility_rules",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_uni_dept_rule", columnNames = {"university_id", "department"})
    }
)
public class UniversityEligibilityRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "university_id", nullable = false)
    private Long universityId;

    @Column(nullable = false, length = 64)
    private String department = "ALL";

    @Column(name = "min_cgpa", nullable = false, precision = 4, scale = 2)
    private BigDecimal minCgpa = BigDecimal.ZERO;

    @Column(name = "max_active_backlogs", nullable = false)
    private Integer maxActiveBacklogs = 0;

    @Column(name = "allow_placed_students", nullable = false)
    private boolean allowPlacedStudents = false;

    @Column(name = "updated_by_admin_id")
    private Long updatedByAdminId;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    protected void onSave() {
        this.updatedAt = LocalDateTime.now();
        if (this.department != null) {
            this.department = this.department.trim().toUpperCase();
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUniversityId() { return universityId; }
    public void setUniversityId(Long universityId) { this.universityId = universityId; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public BigDecimal getMinCgpa() { return minCgpa; }
    public void setMinCgpa(BigDecimal minCgpa) { this.minCgpa = minCgpa; }

    public Integer getMaxActiveBacklogs() { return maxActiveBacklogs; }
    public void setMaxActiveBacklogs(Integer maxActiveBacklogs) { this.maxActiveBacklogs = maxActiveBacklogs; }

    public boolean isAllowPlacedStudents() { return allowPlacedStudents; }
    public void setAllowPlacedStudents(boolean allowPlacedStudents) { this.allowPlacedStudents = allowPlacedStudents; }

    public Long getUpdatedByAdminId() { return updatedByAdminId; }
    public void setUpdatedByAdminId(Long updatedByAdminId) { this.updatedByAdminId = updatedByAdminId; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
