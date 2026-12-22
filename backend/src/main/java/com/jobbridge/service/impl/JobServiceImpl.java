package com.jobbridge.service.impl;

import com.jobbridge.dto.request.RecruitmentRequests.JobRequest;
import com.jobbridge.dto.request.RecruitmentRequests.JobSkillInput;
import com.jobbridge.dto.request.RecruitmentRequests.ReportJobRequest;
import com.jobbridge.dto.response.ApiResponses.*;
import com.jobbridge.dto.response.PageResponse;
import com.jobbridge.entity.*;
import com.jobbridge.enums.*;
import com.jobbridge.exception.BadRequestException;
import com.jobbridge.exception.DuplicateResourceException;
import com.jobbridge.exception.ForbiddenException;
import com.jobbridge.exception.ResourceNotFoundException;
import com.jobbridge.mapper.EntityMapper;
import com.jobbridge.repository.*;
import com.jobbridge.service.JobService;
import com.jobbridge.service.NotificationService;
import com.jobbridge.util.SkillMatcherUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class JobServiceImpl implements JobService {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("createdAt", "salaryMin", "salaryMax", "title", "viewsCount");

    private final JobRepository jobRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final CompanyRepository companyRepository;
    private final SkillRepository skillRepository;
    private final ApplicationRepository applicationRepository;
    private final SavedJobRepository savedJobRepository;
    private final ReportedJobRepository reportedJobRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final EntityMapper mapper;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<JobResponse> searchJobs(String keyword, String location, JobType jobType,
                                                ExperienceLevel experienceLevel, Boolean remoteOnly,
                                                BigDecimal minSalary, int page, int size,
                                                String sortBy, String sortDir, Long viewerUserId) {
        String safeSort = (sortBy != null && ALLOWED_SORT_FIELDS.contains(sortBy)) ? sortBy : "createdAt";
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, Math.min(size, 50), Sort.by(direction, safeSort));

        String cleanKeyword = StringUtils.hasText(keyword) ? keyword.trim() : null;
        String cleanLocation = StringUtils.hasText(location) ? location.trim() : null;

        Page<Job> jobs = jobRepository.searchJobs(
                JobStatus.ACTIVE, cleanKeyword, cleanLocation, jobType, experienceLevel, remoteOnly, minSalary, pageable);

        CandidateProfile candidateViewer = resolveCandidateViewer(viewerUserId);
        Page<JobResponse> mapped = jobs.map(job -> mapJobForViewer(job, candidateViewer));
        return PageResponse.from(mapped);
    }

    @Override
    @Transactional
    public JobResponse getJobById(Long jobId, Long viewerUserId, boolean incrementView) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found."));

        if (incrementView && job.getStatus() == JobStatus.ACTIVE) {
            job.setViewsCount(job.getViewsCount() + 1);
            jobRepository.save(job);
        }

        CandidateProfile candidateViewer = resolveCandidateViewer(viewerUserId);
        return mapJobForViewer(job, candidateViewer);
    }

    @Override
    @Transactional
    public JobResponse createJob(Long recruiterUserId, JobRequest request) {
        RecruiterProfile recruiter = recruiterProfileRepository.findByUserId(recruiterUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found."));

        if (!recruiter.isApproved()) {
            throw new ForbiddenException("Your recruiter account is pending admin approval before you can publish jobs.");
        }
        if (recruiter.getCompany() == null) {
            throw new BadRequestException("Please complete your company profile before posting a job.");
        }
        validateSalaryRange(request.getSalaryMin(), request.getSalaryMax());

        Job job = Job.builder()
                .company(recruiter.getCompany())
                .recruiter(recruiter)
                .title(request.getTitle().trim())
                .description(request.getDescription().trim())
                .requirements(request.getRequirements())
                .responsibilities(request.getResponsibilities())
                .location(request.getLocation().trim())
                .remoteAllowed(request.isRemoteAllowed())
                .jobType(request.getJobType())
                .experienceLevel(request.getExperienceLevel())
                .salaryMin(request.getSalaryMin())
                .salaryMax(request.getSalaryMax())
                .currency(StringUtils.hasText(request.getCurrency()) ? request.getCurrency().trim().toUpperCase() : "INR")
                .openPositions(request.getOpenPositions() != null ? request.getOpenPositions() : 1)
                .applicationDeadline(request.getApplicationDeadline())
                .status(request.getStatus() != null ? request.getStatus() : JobStatus.ACTIVE)
                .viewsCount(0L)
                .build();

        attachSkills(job, request.getSkills());
        job = jobRepository.save(job);
        return mapper.toJobResponse(job, 0, null, null, null);
    }

    @Override
    @Transactional
    public JobResponse updateJob(Long recruiterUserId, Long jobId, JobRequest request) {
        RecruiterProfile recruiter = recruiterProfileRepository.findByUserId(recruiterUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found."));
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found."));

        if (!job.getRecruiter().getId().equals(recruiter.getId())) {
            throw new ForbiddenException("You can only modify jobs posted by your account.");
        }
        validateSalaryRange(request.getSalaryMin(), request.getSalaryMax());

        job.setTitle(request.getTitle().trim());
        job.setDescription(request.getDescription().trim());
        job.setRequirements(request.getRequirements());
        job.setResponsibilities(request.getResponsibilities());
        job.setLocation(request.getLocation().trim());
        job.setRemoteAllowed(request.isRemoteAllowed());
        job.setJobType(request.getJobType());
        job.setExperienceLevel(request.getExperienceLevel());
        job.setSalaryMin(request.getSalaryMin());
        job.setSalaryMax(request.getSalaryMax());
        job.setCurrency(StringUtils.hasText(request.getCurrency()) ? request.getCurrency().trim().toUpperCase() : "INR");
        job.setOpenPositions(request.getOpenPositions() != null ? request.getOpenPositions() : 1);
        job.setApplicationDeadline(request.getApplicationDeadline());
        if (request.getStatus() != null) {
            job.setStatus(request.getStatus());
        }

        job.getJobSkills().clear();
        attachSkills(job, request.getSkills());
        job = jobRepository.save(job);

        long count = applicationRepository.countByJobId(job.getId());
        return mapper.toJobResponse(job, count, null, null, null);
    }

    @Override
    @Transactional
    public void deleteJob(Long recruiterUserId, Long jobId) {
        RecruiterProfile recruiter = recruiterProfileRepository.findByUserId(recruiterUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found."));
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found."));

        if (!job.getRecruiter().getId().equals(recruiter.getId())) {
            throw new ForbiddenException("You can only delete jobs posted by your account.");
        }
        jobRepository.delete(job);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<JobResponse> getRecruiterJobs(Long recruiterUserId, JobStatus status, int page, int size) {
        RecruiterProfile recruiter = recruiterProfileRepository.findByUserId(recruiterUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found."));
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));

        Page<Job> jobs = status != null
                ? jobRepository.findByRecruiterIdAndStatus(recruiter.getId(), status, pageable)
                : jobRepository.findByRecruiterId(recruiter.getId(), pageable);

        return PageResponse.from(jobs.map(job ->
                mapper.toJobResponse(job, applicationRepository.countByJobId(job.getId()), null, null, null)));
    }

    @Override
    @Transactional
    public void reportJob(Long userId, Long jobId, ReportJobRequest request) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found."));
        User reporter = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        if (reportedJobRepository.existsByJobIdAndReportedByIdAndStatus(jobId, userId, ReportStatus.PENDING)) {
            throw new DuplicateResourceException("You already have a pending report for this job.");
        }

        ReportedJob report = ReportedJob.builder()
                .job(job)
                .reportedBy(reporter)
                .reason(request.getReason().trim())
                .description(request.getDescription())
                .status(ReportStatus.PENDING)
                .build();
        reportedJobRepository.save(report);

        for (User admin : userRepository.findByRole(Role.ADMIN)) {
            notificationService.createNotification(
                    admin,
                    NotificationType.JOB_REPORTED,
                    "Job Posting Reported",
                    reporter.getFullName() + " reported \"" + job.getTitle() + "\" for: " + request.getReason(),
                    "/admin/reports"
            );
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<SkillResponse> getAllSkills(String query) {
        List<Skill> skills = StringUtils.hasText(query)
                ? skillRepository.findByNameContainingIgnoreCaseOrderByNameAsc(query.trim())
                : skillRepository.findAllByOrderByNameAsc();
        return skills.stream().map(mapper::toSkillResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PublicStatsResponse getPublicStats() {
        return PublicStatsResponse.builder()
                .activeJobs(jobRepository.countByStatus(JobStatus.ACTIVE))
                .companies(companyRepository.count())
                .candidates(userRepository.countByRole(Role.CANDIDATE))
                .applications(applicationRepository.count())
                .build();
    }

    private void attachSkills(Job job, List<JobSkillInput> skillInputs) {
        if (skillInputs == null || skillInputs.isEmpty()) return;
        Set<String> seen = new java.util.HashSet<>();
        for (JobSkillInput input : skillInputs) {
            if (!StringUtils.hasText(input.getName())) continue;
            String trimmed = input.getName().trim();
            if (!seen.add(trimmed.toLowerCase())) continue;

            Skill skill = skillRepository.findByNameIgnoreCase(trimmed)
                    .orElseGet(() -> skillRepository.save(Skill.builder().name(trimmed).category("General").build()));

            job.getJobSkills().add(JobSkill.builder()
                    .job(job)
                    .skill(skill)
                    .required(input.isRequired())
                    .build());
        }
    }

    private void validateSalaryRange(BigDecimal min, BigDecimal max) {
        if (min != null && max != null && min.compareTo(max) > 0) {
            throw new BadRequestException("Minimum salary cannot be greater than maximum salary.");
        }
    }

    private CandidateProfile resolveCandidateViewer(Long viewerUserId) {
        if (viewerUserId == null) return null;
        return candidateProfileRepository.findByUserId(viewerUserId).orElse(null);
    }

    private JobResponse mapJobForViewer(Job job, CandidateProfile candidateViewer) {
        long applicantsCount = applicationRepository.countByJobId(job.getId());
        if (candidateViewer == null) {
            return mapper.toJobResponse(job, applicantsCount, null, null, null);
        }
        boolean saved = savedJobRepository.existsByCandidateIdAndJobId(candidateViewer.getId(), job.getId());
        boolean applied = applicationRepository.existsByJobIdAndCandidateId(job.getId(), candidateViewer.getId());
        SkillMatcherUtil.SkillMatchResult match = SkillMatcherUtil.calculateMatch(candidateViewer.getSkills(), job.getJobSkills());
        return mapper.toJobResponse(job, applicantsCount, saved, applied, match);
    }
}
