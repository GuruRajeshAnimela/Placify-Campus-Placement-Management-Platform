package com.placify.job.service;

import com.placify.job.dto.CompanyDto;
import com.placify.job.dto.UpsertCompanyRequest;
import com.placify.job.dto.VerificationDecisionRequest;
import com.placify.job.exception.ApiException;
import com.placify.job.model.Company;
import com.placify.job.model.VerificationStatus;
import com.placify.job.repository.CompanyRepository;
import com.placify.job.security.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CompanyService {

    private final CompanyRepository companyRepository;

    public CompanyService(CompanyRepository companyRepository) {
        this.companyRepository = companyRepository;
    }

    @Transactional(readOnly = true)
    public CompanyDto getMyCompany(UserPrincipal recruiter) {
        return companyRepository.findByRecruiterUserId(recruiter.userId())
            .map(this::toDto)
            .orElse(null);
    }

    @Transactional
    public CompanyDto upsertMyCompany(UserPrincipal recruiter, UpsertCompanyRequest req) {
        Company company = companyRepository.findByRecruiterUserId(recruiter.userId())
            .orElseGet(() -> {
                Company c = new Company();
                c.setUniversityId(recruiter.universityId());
                c.setRecruiterUserId(recruiter.userId());
                c.setVerificationStatus(VerificationStatus.PENDING);
                return c;
            });

        if (!company.getUniversityId().equals(recruiter.universityId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Cross-university access denied");
        }

        company.setName(req.name().trim());
        company.setLogoUrl(trimOrNull(req.logoUrl()));
        company.setIndustry(req.industry().trim());
        company.setWebsite(trimOrNull(req.website()));
        company.setDescription(req.description().trim());
        company.setContactName(req.contactName().trim());
        company.setContactEmail(req.contactEmail().trim().toLowerCase());
        company.setContactPhone(trimOrNull(req.contactPhone()));
        company.setLocation(trimOrNull(req.location()));

        // If previously rejected and updated, reset to PENDING for re-verification
        if (company.getVerificationStatus() == VerificationStatus.REJECTED) {
            company.setVerificationStatus(VerificationStatus.PENDING);
            company.setVerificationNotes(null);
            company.setVerifiedByAdminId(null);
            company.setVerifiedAt(null);
        }

        return toDto(companyRepository.save(company));
    }

    @Transactional(readOnly = true)
    public List<CompanyDto> listCompanies(UserPrincipal admin, VerificationStatus status) {
        List<Company> companies = status != null
            ? companyRepository.findAllByUniversityIdAndVerificationStatusOrderByCreatedAtDesc(admin.universityId(), status)
            : companyRepository.findAllByUniversityIdOrderByCreatedAtDesc(admin.universityId());
        return companies.stream().map(this::toDto).toList();
    }

    @Transactional
    public CompanyDto verifyCompany(UserPrincipal admin, Long companyId, VerificationDecisionRequest req) {
        Company company = companyRepository.findByIdAndUniversityId(companyId, admin.universityId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Company not found in your university"));

        company.setVerificationStatus(req.status());
        company.setVerificationNotes(trimOrNull(req.notes()));
        company.setVerifiedByAdminId(admin.userId());
        company.setVerifiedAt(LocalDateTime.now());
        return toDto(companyRepository.save(company));
    }

    public CompanyDto toDto(Company c) {
        return new CompanyDto(
            c.getId(),
            c.getUniversityId(),
            c.getRecruiterUserId(),
            c.getName(),
            c.getLogoUrl(),
            c.getIndustry(),
            c.getWebsite(),
            c.getDescription(),
            c.getContactName(),
            c.getContactEmail(),
            c.getContactPhone(),
            c.getLocation(),
            c.getVerificationStatus(),
            c.getVerificationNotes(),
            c.getVerifiedAt(),
            c.getUpdatedAt()
        );
    }

    private String trimOrNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
