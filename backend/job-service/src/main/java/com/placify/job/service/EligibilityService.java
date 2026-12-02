package com.placify.job.service;

import com.placify.job.dto.EligibilityCheckDto;
import com.placify.job.dto.RemoteStudentProfileDto;
import com.placify.job.dto.SaveUniversityRuleRequest;
import com.placify.job.dto.UniversityEligibilityRuleDto;
import com.placify.job.exception.ApiException;
import com.placify.job.model.*;
import com.placify.job.repository.UniversityEligibilityRuleRepository;
import com.placify.job.security.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
public class EligibilityService {

    private final UniversityEligibilityRuleRepository ruleRepository;

    public EligibilityService(UniversityEligibilityRuleRepository ruleRepository) {
        this.ruleRepository = ruleRepository;
    }

    @Transactional(readOnly = true)
    public List<UniversityEligibilityRuleDto> listRules(UserPrincipal principal) {
        return ruleRepository.findAllByUniversityIdOrderByDepartmentAsc(principal.universityId())
            .stream()
            .map(this::toDto)
            .toList();
    }

    @Transactional
    public UniversityEligibilityRuleDto saveRule(UserPrincipal admin, SaveUniversityRuleRequest req) {
        String dept = req.department().trim().toUpperCase(Locale.ROOT);
        UniversityEligibilityRule rule = ruleRepository
            .findByUniversityIdAndDepartmentIgnoreCase(admin.universityId(), dept)
            .orElseGet(() -> {
                UniversityEligibilityRule r = new UniversityEligibilityRule();
                r.setUniversityId(admin.universityId());
                r.setDepartment(dept);
                return r;
            });

        rule.setMinCgpa(req.minCgpa());
        rule.setMaxActiveBacklogs(req.maxActiveBacklogs());
        rule.setAllowPlacedStudents(req.allowPlacedStudents());
        rule.setUpdatedByAdminId(admin.userId());

        return toDto(ruleRepository.save(rule));
    }

    @Transactional
    public void deleteRule(UserPrincipal admin, Long ruleId) {
        UniversityEligibilityRule rule = ruleRepository.findByIdAndUniversityId(ruleId, admin.universityId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Eligibility rule not found"));
        ruleRepository.delete(rule);
    }

    public EligibilityCheckDto evaluate(Job job, RemoteStudentProfileDto student, List<UniversityEligibilityRule> uniRules) {
        List<EligibilityCheckDto.CriterionCheck> checks = new ArrayList<>();
        List<String> reasons = new ArrayList<>();

        boolean profileOk = student != null
            && student.cgpa() != null
            && student.department() != null && !student.department().isBlank()
            && student.graduationYear() != null
            && student.registrationNumber() != null && !student.registrationNumber().isBlank();

        checks.add(new EligibilityCheckDto.CriterionCheck(
            "Profile Complete",
            profileOk,
            profileOk ? "Academic profile verified" : "Complete CGPA, department, graduation year, and registration number"
        ));
        if (!profileOk) {
            reasons.add("Complete your student profile (CGPA, department, graduation year, registration number) first.");
            return new EligibilityCheckDto(false, reasons, checks);
        }

        // Job active & deadline check
        boolean jobOpen = job.getStatus() == JobStatus.OPEN && job.getApprovalStatus() == VerificationStatus.APPROVED;
        boolean deadlineOk = job.getApplicationDeadline() == null || !LocalDate.now().isAfter(job.getApplicationDeadline());
        checks.add(new EligibilityCheckDto.CriterionCheck(
            "Drive Status",
            jobOpen && deadlineOk,
            (jobOpen && deadlineOk) ? "Applications open" : "Job is closed or application deadline passed"
        ));
        if (!jobOpen || !deadlineOk) {
            reasons.add("This job opening is closed or past its application deadline.");
        }

        // University rule check (prefer department-specific rule, fallback to ALL)
        UniversityEligibilityRule applicableRule = uniRules.stream()
            .filter(r -> r.getDepartment().equalsIgnoreCase(student.department()))
            .findFirst()
            .or(() -> uniRules.stream().filter(r -> "ALL".equalsIgnoreCase(r.getDepartment())).findFirst())
            .orElse(null);

        if (applicableRule != null) {
            if (!applicableRule.isAllowPlacedStudents() && "PLACED".equalsIgnoreCase(student.placementStatus())) {
                checks.add(new EligibilityCheckDto.CriterionCheck(
                    "University Placement Policy",
                    false,
                    "University policy restricts already-placed students from applying"
                ));
                reasons.add("University placement policy restricts already-placed students from applying to additional drives.");
            } else {
                checks.add(new EligibilityCheckDto.CriterionCheck(
                    "University Placement Policy",
                    true,
                    "Meets university placement rules"
                ));
            }
            if (student.cgpa().compareTo(applicableRule.getMinCgpa()) < 0) {
                reasons.add("Your CGPA (" + student.cgpa() + ") is below the university minimum (" + applicableRule.getMinCgpa() + ").");
            }
            int backlogs = Optional.ofNullable(student.activeBacklogs()).orElse(0);
            if (backlogs > applicableRule.getMaxActiveBacklogs()) {
                reasons.add("Active backlogs (" + backlogs + ") exceed the university limit (" + applicableRule.getMaxActiveBacklogs() + ").");
            }
        }

        EligibilityCriteria criteria = job.getEligibilityCriteria();
        if (criteria != null) {
            BigDecimal minCgpa = Optional.ofNullable(criteria.getMinCgpa()).orElse(BigDecimal.ZERO);
            boolean cgpaOk = student.cgpa().compareTo(minCgpa) >= 0;
            checks.add(new EligibilityCheckDto.CriterionCheck(
                "Minimum CGPA (" + minCgpa + ")",
                cgpaOk,
                "Your CGPA: " + student.cgpa()
            ));
            if (!cgpaOk) {
                reasons.add("Requires minimum CGPA of " + minCgpa + " (yours: " + student.cgpa() + ").");
            }

            int maxBacklogs = Optional.ofNullable(criteria.getMaxBacklogs()).orElse(0);
            int studentBacklogs = Optional.ofNullable(student.activeBacklogs()).orElse(0);
            boolean backlogsOk = studentBacklogs <= maxBacklogs;
            checks.add(new EligibilityCheckDto.CriterionCheck(
                "Active Backlogs (Max " + maxBacklogs + ")",
                backlogsOk,
                "Your active backlogs: " + studentBacklogs
            ));
            if (!backlogsOk) {
                reasons.add("Allows at most " + maxBacklogs + " active backlog(s) (yours: " + studentBacklogs + ").");
            }

            String allowedDepts = Optional.ofNullable(criteria.getAllowedDepartments()).orElse("ALL").trim();
            boolean deptOk = "ALL".equalsIgnoreCase(allowedDepts) || allowedDepts.isEmpty()
                || Arrays.stream(allowedDepts.split(","))
                    .map(String::trim)
                    .anyMatch(d -> d.equalsIgnoreCase(student.department()));
            checks.add(new EligibilityCheckDto.CriterionCheck(
                "Department (" + allowedDepts + ")",
                deptOk,
                "Your department: " + student.department()
            ));
            if (!deptOk) {
                reasons.add("Open only to departments: " + allowedDepts + " (yours: " + student.department() + ").");
            }

            String gradYears = criteria.getGraduationYears();
            if (gradYears != null && !gradYears.isBlank() && !"ALL".equalsIgnoreCase(gradYears.trim())) {
                String studentYearStr = String.valueOf(student.graduationYear());
                boolean yearOk = Arrays.stream(gradYears.split(","))
                    .map(String::trim)
                    .anyMatch(y -> y.equals(studentYearStr));
                checks.add(new EligibilityCheckDto.CriterionCheck(
                    "Graduation Year (" + gradYears + ")",
                    yearOk,
                    "Your graduation year: " + studentYearStr
                ));
                if (!yearOk) {
                    reasons.add("Open only to graduation year(s): " + gradYears + " (yours: " + studentYearStr + ").");
                }
            }
        }

        return new EligibilityCheckDto(reasons.isEmpty(), reasons, checks);
    }

    private UniversityEligibilityRuleDto toDto(UniversityEligibilityRule r) {
        return new UniversityEligibilityRuleDto(
            r.getId(),
            r.getUniversityId(),
            r.getDepartment(),
            r.getMinCgpa(),
            r.getMaxActiveBacklogs(),
            r.isAllowPlacedStudents(),
            r.getUpdatedAt()
        );
    }
}
