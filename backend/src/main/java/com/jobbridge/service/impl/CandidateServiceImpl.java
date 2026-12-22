package com.jobbridge.service.impl;

import com.jobbridge.dto.request.ProfileRequests.AddCandidateSkillRequest;
import com.jobbridge.dto.request.ProfileRequests.UpdateCandidateProfileRequest;
import com.jobbridge.dto.response.ApiResponses.*;
import com.jobbridge.dto.response.PageResponse;
import com.jobbridge.entity.*;
import com.jobbridge.enums.ApplicationStatus;
import com.jobbridge.enums.InterviewStatus;
import com.jobbridge.enums.JobStatus;
import com.jobbridge.enums.SkillProficiency;
import com.jobbridge.exception.ResourceNotFoundException;
import com.jobbridge.mapper.EntityMapper;
import com.jobbridge.repository.*;
import com.jobbridge.service.CandidateService;
import com.jobbridge.util.SkillMatcherUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.*;

@Service
@RequiredArgsConstructor
public class CandidateServiceImpl implements CandidateService {

    private final CandidateProfileRepository candidateProfileRepository;
    private final UserRepository userRepository;
    private final SkillRepository skillRepository;
    private final CandidateSkillRepository candidateSkillRepository;
    private final ResumeRepository resumeRepository;
    private final SavedJobRepository savedJobRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final InterviewRepository interviewRepository;
    private final EntityMapper mapper;

    @Override
    @Transactional(readOnly = true)
    public CandidateProfileResponse getProfile(Long userId) {
        CandidateProfile profile = getCandidateByUserId(userId);
        List<Resume> resumes = resumeRepository.findByCandidateIdOrderByUploadedAtDesc(profile.getId());
        return mapper.toCandidateProfileResponse(profile, resumes);
    }

    @Override
    @Transactional
    public CandidateProfileResponse updateProfile(Long userId, UpdateCandidateProfileRequest request) {
        CandidateProfile profile = getCandidateByUserId(userId);
        User user = profile.getUser();

        if (StringUtils.hasText(request.getFullName())) {
            user.setFullName(request.getFullName().trim());
        }
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone());
        }
        userRepository.save(user);

        profile.setHeadline(request.getHeadline());
        profile.setBio(request.getBio());
        profile.setLocation(request.getLocation());
        profile.setCurrentTitle(request.getCurrentTitle());
        if (request.getYearsOfExperience() != null) {
            profile.setYearsOfExperience(request.getYearsOfExperience());
        }
        profile.setExpectedSalary(request.getExpectedSalary());
        profile.setEducationDetails(request.getEducationDetails());
        profile.setWorkExperienceDetails(request.getWorkExperienceDetails());
        profile.setLinkedinUrl(request.getLinkedinUrl());
        profile.setGithubUrl(request.getGithubUrl());
        profile.setPortfolioUrl(request.getPortfolioUrl());
        if (request.getOpenToWork() != null) {
            profile.setOpenToWork(request.getOpenToWork());
        }

        profile = candidateProfileRepository.save(profile);
        List<Resume> resumes = resumeRepository.findByCandidateIdOrderByUploadedAtDesc(profile.getId());
        return mapper.toCandidateProfileResponse(profile, resumes);
    }

    @Override
    @Transactional
    public List<SkillResponse> addSkill(Long userId, AddCandidateSkillRequest request) {
        CandidateProfile profile = getCandidateByUserId(userId);
        String skillName = request.getSkillName().trim();

        Skill skill = skillRepository.findByNameIgnoreCase(skillName)
                .orElseGet(() -> skillRepository.save(Skill.builder()
                        .name(skillName)
                        .category(StringUtils.hasText(request.getCategory()) ? request.getCategory().trim() : "General")
                        .build()));

        SkillProficiency proficiency = request.getProficiency() != null
                ? request.getProficiency()
                : SkillProficiency.INTERMEDIATE;

        CandidateSkill candidateSkill = candidateSkillRepository
                .findByCandidateIdAndSkillId(profile.getId(), skill.getId())
                .orElse(null);

        if (candidateSkill == null) {
            candidateSkill = CandidateSkill.builder()
                    .candidate(profile)
                    .skill(skill)
                    .proficiency(proficiency)
                    .build();
        } else {
            candidateSkill.setProficiency(proficiency);
        }
        candidateSkillRepository.save(candidateSkill);

        return candidateSkillRepository.findByCandidateId(profile.getId())
                .stream()
                .map(mapper::toCandidateSkillResponse)
                .toList();
    }

    @Override
    @Transactional
    public void removeSkill(Long userId, Long skillId) {
        CandidateProfile profile = getCandidateByUserId(userId);
        candidateSkillRepository.deleteByCandidateIdAndSkillId(profile.getId(), skillId);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<SavedJobResponse> getSavedJobs(Long userId, int page, int size) {
        CandidateProfile profile = getCandidateByUserId(userId);
        Page<SavedJob> saved = savedJobRepository.findByCandidateIdOrderBySavedAtDesc(profile.getId(), PageRequest.of(page, size));
        return PageResponse.from(saved.map(sj -> {
            Job job = sj.getJob();
            boolean applied = applicationRepository.existsByJobIdAndCandidateId(job.getId(), profile.getId());
            long count = applicationRepository.countByJobId(job.getId());
            SkillMatcherUtil.SkillMatchResult match = SkillMatcherUtil.calculateMatch(profile.getSkills(), job.getJobSkills());
            return SavedJobResponse.builder()
                    .id(sj.getId())
                    .job(mapper.toJobResponse(job, count, true, applied, match))
                    .savedAt(sj.getSavedAt())
                    .build();
        }));
    }

    @Override
    @Transactional
    public void saveJob(Long userId, Long jobId) {
        CandidateProfile profile = getCandidateByUserId(userId);
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found."));
        if (!savedJobRepository.existsByCandidateIdAndJobId(profile.getId(), jobId)) {
            savedJobRepository.save(SavedJob.builder().candidate(profile).job(job).build());
        }
    }

    @Override
    @Transactional
    public void unsaveJob(Long userId, Long jobId) {
        CandidateProfile profile = getCandidateByUserId(userId);
        savedJobRepository.deleteByCandidateIdAndJobId(profile.getId(), jobId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<JobResponse> getRecommendedJobs(Long userId) {
        CandidateProfile profile = getCandidateByUserId(userId);
        List<Job> activeJobs = jobRepository.findByStatus(JobStatus.ACTIVE);

        return activeJobs.stream()
                .map(job -> {
                    SkillMatcherUtil.SkillMatchResult match = SkillMatcherUtil.calculateMatch(profile.getSkills(), job.getJobSkills());
                    boolean saved = savedJobRepository.existsByCandidateIdAndJobId(profile.getId(), job.getId());
                    boolean applied = applicationRepository.existsByJobIdAndCandidateId(job.getId(), profile.getId());
                    long count = applicationRepository.countByJobId(job.getId());
                    return mapper.toJobResponse(job, count, saved, applied, match);
                })
                .sorted(Comparator.comparing(JobResponse::getMatchScore, Comparator.nullsLast(Comparator.reverseOrder()))
                        .thenComparing(JobResponse::getCreatedAt, Comparator.reverseOrder()))
                .limit(20)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CandidateDashboardResponse getDashboard(Long userId) {
        CandidateProfile profile = getCandidateByUserId(userId);
        long totalApps = applicationRepository.countByCandidateId(profile.getId());
        long shortlisted = applicationRepository.countByCandidateIdAndStatus(profile.getId(), ApplicationStatus.SHORTLISTED)
                + applicationRepository.countByCandidateIdAndStatus(profile.getId(), ApplicationStatus.INTERVIEW_SCHEDULED)
                + applicationRepository.countByCandidateIdAndStatus(profile.getId(), ApplicationStatus.OFFERED);
        long interviewsCount = interviewRepository.countByApplicationCandidateIdAndStatus(profile.getId(), InterviewStatus.SCHEDULED)
                + interviewRepository.countByApplicationCandidateIdAndStatus(profile.getId(), InterviewStatus.RESCHEDULED);
        long savedCount = savedJobRepository.countByCandidateId(profile.getId());
        long resumesCount = resumeRepository.countByCandidateId(profile.getId());

        List<ApplicationResponse> recentApps = applicationRepository
                .findByCandidateId(profile.getId(), PageRequest.of(0, 5, Sort.by(Sort.Direction.DESC, "appliedAt")))
                .stream()
                .map(app -> mapper.toApplicationResponse(app,
                        SkillMatcherUtil.calculateMatch(profile.getSkills(), app.getJob().getJobSkills())))
                .toList();

        List<InterviewResponse> upcomingInterviews = interviewRepository
                .findByApplicationCandidateIdOrderByScheduledAtAsc(profile.getId(), PageRequest.of(0, 5))
                .stream()
                .map(mapper::toInterviewResponse)
                .toList();

        List<JobResponse> recommended = getRecommendedJobs(userId).stream().limit(4).toList();

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (ApplicationStatus st : ApplicationStatus.values()) {
            byStatus.put(st.name(), applicationRepository.countByCandidateIdAndStatus(profile.getId(), st));
        }

        return CandidateDashboardResponse.builder()
                .totalApplications(totalApps)
                .shortlistedCount(shortlisted)
                .interviewsCount(interviewsCount)
                .savedJobsCount(savedCount)
                .resumesCount(resumesCount)
                .profileCompletion(mapper.calculateProfileCompletion(profile, resumesCount > 0))
                .recentApplications(recentApps)
                .upcomingInterviews(upcomingInterviews)
                .recommendedJobs(recommended)
                .applicationsByStatus(byStatus)
                .build();
    }

    private CandidateProfile getCandidateByUserId(Long userId) {
        return candidateProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found."));
    }
}
