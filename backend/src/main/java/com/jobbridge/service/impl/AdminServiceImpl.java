package com.jobbridge.service.impl;

import com.jobbridge.dto.request.RecruitmentRequests.ResolveReportRequest;
import com.jobbridge.dto.response.ApiResponses.*;
import com.jobbridge.dto.response.AuthResponses.UserResponse;
import com.jobbridge.dto.response.PageResponse;
import com.jobbridge.entity.*;
import com.jobbridge.enums.*;
import com.jobbridge.exception.BadRequestException;
import com.jobbridge.exception.ResourceNotFoundException;
import com.jobbridge.mapper.EntityMapper;
import com.jobbridge.repository.*;
import com.jobbridge.service.AdminService;
import com.jobbridge.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final ReportedJobRepository reportedJobRepository;
    private final NotificationService notificationService;
    private final EntityMapper mapper;

    @Override
    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboard() {
        Map<String, Long> appsByStatus = new LinkedHashMap<>();
        for (ApplicationStatus status : ApplicationStatus.values()) {
            appsByStatus.put(status.name(), 0L);
        }
        for (Object[] row : applicationRepository.countApplicationsByStatus()) {
            appsByStatus.put(((ApplicationStatus) row[0]).name(), (Long) row[1]);
        }

        Map<String, Long> jobsByType = new LinkedHashMap<>();
        for (JobType type : JobType.values()) {
            jobsByType.put(type.name(), 0L);
        }
        for (Object[] row : jobRepository.countJobsByType()) {
            jobsByType.put(((JobType) row[0]).name(), (Long) row[1]);
        }

        List<ReportedJobResponse> recentReports = reportedJobRepository
                .findByStatusOrderByCreatedAtDesc(ReportStatus.PENDING, PageRequest.of(0, 5))
                .stream()
                .map(mapper::toReportedJobResponse)
                .toList();

        List<RecruiterProfileResponse> pendingRecruiters = recruiterProfileRepository
                .findByApproved(false, PageRequest.of(0, 5, Sort.by(Sort.Direction.DESC, "createdAt")))
                .stream()
                .map(mapper::toRecruiterProfileResponse)
                .toList();

        return AdminDashboardResponse.builder()
                .totalUsers(userRepository.count())
                .totalCandidates(userRepository.countByRole(Role.CANDIDATE))
                .totalRecruiters(userRepository.countByRole(Role.RECRUITER))
                .pendingRecruiters(recruiterProfileRepository.countByApproved(false))
                .suspendedUsers(userRepository.countByStatus(AccountStatus.SUSPENDED))
                .totalCompanies(companyRepository.count())
                .totalJobs(jobRepository.count())
                .activeJobs(jobRepository.countByStatus(JobStatus.ACTIVE))
                .totalApplications(applicationRepository.count())
                .pendingReports(reportedJobRepository.countByStatus(ReportStatus.PENDING))
                .applicationsByStatus(appsByStatus)
                .jobsByType(jobsByType)
                .recentReports(recentReports)
                .pendingRecruiterList(pendingRecruiters)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<UserResponse> getUsers(Role role, AccountStatus status, String search, int page, int size) {
        String cleanSearch = StringUtils.hasText(search) ? search.trim() : null;
        Page<User> users = userRepository.searchUsers(role, status, cleanSearch,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")));
        return PageResponse.from(users.map(this::enrichUser));
    }

    @Override
    @Transactional
    public UserResponse updateUserStatus(Long adminUserId, Long targetUserId, AccountStatus status) {
        if (adminUserId.equals(targetUserId) && status == AccountStatus.SUSPENDED) {
            throw new BadRequestException("You cannot suspend your own administrator account.");
        }
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        user.setStatus(status);
        if (status == AccountStatus.SUSPENDED) {
            user.setRefreshToken(null);
        }
        user = userRepository.save(user);
        return enrichUser(user);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<RecruiterProfileResponse> getRecruiters(Boolean approved, int page, int size) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<RecruiterProfile> result = approved != null
                ? recruiterProfileRepository.findByApproved(approved, pageable)
                : recruiterProfileRepository.findAll(pageable);
        return PageResponse.from(result.map(mapper::toRecruiterProfileResponse));
    }

    @Override
    @Transactional
    public RecruiterProfileResponse approveRecruiter(Long recruiterProfileId) {
        RecruiterProfile recruiter = recruiterProfileRepository.findById(recruiterProfileId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found."));
        recruiter.setApproved(true);
        recruiter.setApprovedAt(LocalDateTime.now());
        recruiter = recruiterProfileRepository.save(recruiter);

        User user = recruiter.getUser();
        if (user.getStatus() == AccountStatus.PENDING_APPROVAL) {
            user.setStatus(AccountStatus.ACTIVE);
            userRepository.save(user);
        }

        notificationService.createNotification(
                user,
                NotificationType.RECRUITER_APPROVED,
                "Recruiter Account Approved!",
                "Congratulations! Your recruiter account has been approved. You can now publish job vacancies.",
                "/recruiter/jobs/new"
        );

        return mapper.toRecruiterProfileResponse(recruiter);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<JobResponse> getAllJobs(String keyword, JobStatus status, int page, int size) {
        String cleanKeyword = StringUtils.hasText(keyword) ? keyword.trim() : null;
        Page<Job> jobs = jobRepository.searchJobs(status, cleanKeyword, null, null, null, null, null,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")));
        return PageResponse.from(jobs.map(job ->
                mapper.toJobResponse(job, applicationRepository.countByJobId(job.getId()), null, null, null)));
    }

    @Override
    @Transactional
    public JobResponse updateJobStatus(Long jobId, JobStatus status) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found."));
        job.setStatus(status);
        job = jobRepository.save(job);
        return mapper.toJobResponse(job, applicationRepository.countByJobId(job.getId()), null, null, null);
    }

    @Override
    @Transactional
    public void deleteJob(Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found."));
        jobRepository.delete(job);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ReportedJobResponse> getReportedJobs(ReportStatus status, int page, int size) {
        PageRequest pageable = PageRequest.of(page, size);
        Page<ReportedJob> reports = status != null
                ? reportedJobRepository.findByStatusOrderByCreatedAtDesc(status, pageable)
                : reportedJobRepository.findAllByOrderByCreatedAtDesc(pageable);
        return PageResponse.from(reports.map(mapper::toReportedJobResponse));
    }

    @Override
    @Transactional
    public ReportedJobResponse resolveReport(Long reportId, ResolveReportRequest request) {
        ReportedJob report = reportedJobRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found."));
        report.setStatus(request.getStatus());
        report.setAdminNotes(request.getAdminNotes());
        report.setResolvedAt(LocalDateTime.now());

        if (request.isRemoveJob()) {
            Job job = report.getJob();
            job.setStatus(JobStatus.REMOVED);
            jobRepository.save(job);

            notificationService.createNotification(
                    job.getRecruiter().getUser(),
                    NotificationType.SYSTEM,
                    "Job Posting Removed",
                    "Your job posting \"" + job.getTitle() + "\" was removed following an admin review.",
                    "/recruiter/jobs"
            );
        }

        return mapper.toReportedJobResponse(reportedJobRepository.save(report));
    }

    private UserResponse enrichUser(User user) {
        if (user.getRole() == Role.CANDIDATE) {
            CandidateProfile cp = candidateProfileRepository.findByUserId(user.getId()).orElse(null);
            return mapper.toUserResponse(user, cp != null ? cp.getId() : null, null, null);
        } else if (user.getRole() == Role.RECRUITER) {
            RecruiterProfile rp = recruiterProfileRepository.findByUserId(user.getId()).orElse(null);
            return mapper.toUserResponse(user,
                    rp != null ? rp.getId() : null,
                    rp != null ? rp.isApproved() : false,
                    rp != null ? rp.getCompany() : null);
        }
        return mapper.toUserResponse(user, null, null, null);
    }
}
