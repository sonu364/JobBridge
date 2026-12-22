package com.jobbridge.service.impl;

import com.jobbridge.dto.request.ProfileRequests.UpdateCompanyRequest;
import com.jobbridge.dto.request.ProfileRequests.UpdateRecruiterProfileRequest;
import com.jobbridge.dto.response.ApiResponses.*;
import com.jobbridge.dto.response.PageResponse;
import com.jobbridge.entity.*;
import com.jobbridge.enums.ApplicationStatus;
import com.jobbridge.enums.InterviewStatus;
import com.jobbridge.enums.JobStatus;
import com.jobbridge.exception.ResourceNotFoundException;
import com.jobbridge.mapper.EntityMapper;
import com.jobbridge.repository.*;
import com.jobbridge.service.RecruiterService;
import com.jobbridge.util.SkillMatcherUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class RecruiterServiceImpl implements RecruiterService {

    private final RecruiterProfileRepository recruiterProfileRepository;
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final ResumeRepository resumeRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final InterviewRepository interviewRepository;
    private final EntityMapper mapper;

    @Override
    @Transactional(readOnly = true)
    public RecruiterProfileResponse getProfile(Long userId) {
        return mapper.toRecruiterProfileResponse(getRecruiterByUserId(userId));
    }

    @Override
    @Transactional
    public RecruiterProfileResponse updateProfile(Long userId, UpdateRecruiterProfileRequest request) {
        RecruiterProfile recruiter = getRecruiterByUserId(userId);
        User user = recruiter.getUser();

        if (StringUtils.hasText(request.getFullName())) {
            user.setFullName(request.getFullName().trim());
        }
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone());
        }
        userRepository.save(user);

        recruiter.setDesignation(request.getDesignation());
        recruiter.setDepartment(request.getDepartment());
        recruiter.setBio(request.getBio());
        return mapper.toRecruiterProfileResponse(recruiterProfileRepository.save(recruiter));
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyResponse getCompany(Long userId) {
        RecruiterProfile recruiter = getRecruiterByUserId(userId);
        return mapper.toCompanyResponse(recruiter.getCompany());
    }

    @Override
    @Transactional
    public CompanyResponse updateCompany(Long userId, UpdateCompanyRequest request) {
        RecruiterProfile recruiter = getRecruiterByUserId(userId);
        Company company = recruiter.getCompany();
        if (company == null) {
            company = new Company();
        }

        company.setName(request.getName().trim());
        company.setIndustry(request.getIndustry());
        company.setCompanySize(request.getCompanySize());
        company.setWebsite(request.getWebsite());
        company.setLocation(request.getLocation());
        company.setHeadquarters(request.getHeadquarters());
        company.setDescription(request.getDescription());
        company.setFoundedYear(request.getFoundedYear());
        company.setLogoUrl(request.getLogoUrl());
        company = companyRepository.save(company);

        if (recruiter.getCompany() == null) {
            recruiter.setCompany(company);
            recruiterProfileRepository.save(recruiter);
        }

        return mapper.toCompanyResponse(company);
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyResponse getPublicCompanyById(Long companyId) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found."));
        return mapper.toCompanyResponse(company);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<CandidateProfileResponse> searchCandidates(String keyword, String location, int page, int size) {
        String cleanKeyword = StringUtils.hasText(keyword) ? keyword.trim() : null;
        String cleanLocation = StringUtils.hasText(location) ? location.trim() : null;

        Page<CandidateProfile> results = candidateProfileRepository.searchCandidates(
                cleanKeyword, cleanLocation, PageRequest.of(page, size));
        return PageResponse.from(results.map(profile ->
                mapper.toCandidateProfileResponse(profile, resumeRepository.findByCandidateIdOrderByUploadedAtDesc(profile.getId()))));
    }

    @Override
    @Transactional(readOnly = true)
    public CandidateProfileResponse getCandidateDetails(Long recruiterUserId, Long candidateProfileId) {
        getRecruiterByUserId(recruiterUserId); // ensure caller is a valid recruiter
        CandidateProfile profile = candidateProfileRepository.findById(candidateProfileId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found."));
        List<Resume> resumes = resumeRepository.findByCandidateIdOrderByUploadedAtDesc(profile.getId());
        return mapper.toCandidateProfileResponse(profile, resumes);
    }

    @Override
    @Transactional(readOnly = true)
    public RecruiterDashboardResponse getDashboard(Long userId) {
        RecruiterProfile recruiter = getRecruiterByUserId(userId);
        long totalJobs = jobRepository.countByRecruiterId(recruiter.getId());
        long activeJobs = jobRepository.countByRecruiterIdAndStatus(recruiter.getId(), JobStatus.ACTIVE);
        long totalApplicants = applicationRepository.countByJobRecruiterId(recruiter.getId());
        long shortlisted = applicationRepository.countByJobRecruiterIdAndStatus(recruiter.getId(), ApplicationStatus.SHORTLISTED)
                + applicationRepository.countByJobRecruiterIdAndStatus(recruiter.getId(), ApplicationStatus.INTERVIEW_SCHEDULED)
                + applicationRepository.countByJobRecruiterIdAndStatus(recruiter.getId(), ApplicationStatus.OFFERED);
        long interviewsScheduled = interviewRepository.countByApplicationJobRecruiterIdAndStatus(recruiter.getId(), InterviewStatus.SCHEDULED)
                + interviewRepository.countByApplicationJobRecruiterIdAndStatus(recruiter.getId(), InterviewStatus.RESCHEDULED);

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (ApplicationStatus st : ApplicationStatus.values()) {
            byStatus.put(st.name(), 0L);
        }
        for (Object[] row : applicationRepository.countRecruiterApplicationsByStatus(recruiter.getId())) {
            byStatus.put(((ApplicationStatus) row[0]).name(), (Long) row[1]);
        }

        List<ApplicationResponse> recentApps = applicationRepository
                .findByRecruiterFilters(recruiter.getId(), null, null,
                        PageRequest.of(0, 5, Sort.by(Sort.Direction.DESC, "appliedAt")))
                .stream()
                .map(app -> mapper.toApplicationResponse(app,
                        SkillMatcherUtil.calculateMatch(app.getCandidate().getSkills(), app.getJob().getJobSkills())))
                .toList();

        List<InterviewResponse> upcomingInterviews = interviewRepository
                .findByApplicationJobRecruiterIdOrderByScheduledAtAsc(recruiter.getId(), PageRequest.of(0, 5))
                .stream()
                .map(mapper::toInterviewResponse)
                .toList();

        return RecruiterDashboardResponse.builder()
                .totalJobs(totalJobs)
                .activeJobs(activeJobs)
                .totalApplicants(totalApplicants)
                .shortlistedCount(shortlisted)
                .interviewsScheduled(interviewsScheduled)
                .approved(recruiter.isApproved())
                .applicantsByStatus(byStatus)
                .recentApplications(recentApps)
                .upcomingInterviews(upcomingInterviews)
                .build();
    }

    private RecruiterProfile getRecruiterByUserId(Long userId) {
        return recruiterProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found."));
    }
}
