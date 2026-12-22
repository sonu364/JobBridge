package com.jobbridge.mapper;

import com.jobbridge.dto.response.ApiResponses.*;
import com.jobbridge.dto.response.AuthResponses.UserResponse;
import com.jobbridge.entity.*;
import com.jobbridge.util.SkillMatcherUtil;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.util.List;

/**
 * Explicit, readable mapper converting JPA entities to API response DTOs.
 * Avoids leaking entity internals (such as password hashes or lazy proxies).
 */
@Component
public class EntityMapper {

    public UserResponse toUserResponse(User user, Long profileId, Boolean recruiterApproved, Company company) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .role(user.getRole())
                .status(user.getStatus())
                .emailVerified(user.isEmailVerified())
                .profileId(profileId)
                .recruiterApproved(recruiterApproved)
                .companyId(company != null ? company.getId() : null)
                .companyName(company != null ? company.getName() : null)
                .createdAt(user.getCreatedAt())
                .build();
    }

    public CompanyResponse toCompanyResponse(Company company) {
        if (company == null) return null;
        return CompanyResponse.builder()
                .id(company.getId())
                .name(company.getName())
                .industry(company.getIndustry())
                .companySize(company.getCompanySize())
                .website(company.getWebsite())
                .location(company.getLocation())
                .headquarters(company.getHeadquarters())
                .description(company.getDescription())
                .foundedYear(company.getFoundedYear())
                .logoUrl(company.getLogoUrl())
                .createdAt(company.getCreatedAt())
                .build();
    }

    public SkillResponse toSkillResponse(Skill skill) {
        return SkillResponse.builder()
                .id(skill.getId())
                .name(skill.getName())
                .category(skill.getCategory())
                .build();
    }

    public SkillResponse toCandidateSkillResponse(CandidateSkill cs) {
        return SkillResponse.builder()
                .id(cs.getSkill().getId())
                .name(cs.getSkill().getName())
                .category(cs.getSkill().getCategory())
                .proficiency(cs.getProficiency())
                .build();
    }

    public SkillResponse toJobSkillResponse(JobSkill js) {
        return SkillResponse.builder()
                .id(js.getSkill().getId())
                .name(js.getSkill().getName())
                .category(js.getSkill().getCategory())
                .required(js.isRequired())
                .build();
    }

    public ResumeResponse toResumeResponse(Resume resume) {
        if (resume == null) return null;
        return ResumeResponse.builder()
                .id(resume.getId())
                .originalFileName(resume.getOriginalFileName())
                .contentType(resume.getContentType())
                .fileSize(resume.getFileSize())
                .primary(resume.isPrimary())
                .uploadedAt(resume.getUploadedAt())
                .build();
    }

    public CandidateProfileResponse toCandidateProfileResponse(CandidateProfile profile, List<Resume> resumes) {
        List<SkillResponse> skillList = profile.getSkills() == null
                ? List.of()
                : profile.getSkills().stream().map(this::toCandidateSkillResponse).toList();
        List<ResumeResponse> resumeList = resumes == null
                ? List.of()
                : resumes.stream().map(this::toResumeResponse).toList();

        return CandidateProfileResponse.builder()
                .id(profile.getId())
                .userId(profile.getUser().getId())
                .fullName(profile.getUser().getFullName())
                .email(profile.getUser().getEmail())
                .phone(profile.getUser().getPhone())
                .headline(profile.getHeadline())
                .bio(profile.getBio())
                .location(profile.getLocation())
                .currentTitle(profile.getCurrentTitle())
                .yearsOfExperience(profile.getYearsOfExperience())
                .expectedSalary(profile.getExpectedSalary())
                .educationDetails(profile.getEducationDetails())
                .workExperienceDetails(profile.getWorkExperienceDetails())
                .linkedinUrl(profile.getLinkedinUrl())
                .githubUrl(profile.getGithubUrl())
                .portfolioUrl(profile.getPortfolioUrl())
                .openToWork(profile.isOpenToWork())
                .skills(skillList)
                .resumes(resumeList)
                .profileCompletion(calculateProfileCompletion(profile, !resumeList.isEmpty()))
                .updatedAt(profile.getUpdatedAt())
                .build();
    }

    public int calculateProfileCompletion(CandidateProfile profile, boolean hasResume) {
        int score = 15; // Basic account exists
        if (StringUtils.hasText(profile.getHeadline())) score += 10;
        if (StringUtils.hasText(profile.getBio())) score += 10;
        if (StringUtils.hasText(profile.getLocation())) score += 10;
        if (StringUtils.hasText(profile.getEducationDetails())) score += 15;
        if (StringUtils.hasText(profile.getWorkExperienceDetails())) score += 10;
        if (profile.getSkills() != null && !profile.getSkills().isEmpty()) score += 15;
        if (hasResume) score += 15;
        return Math.min(score, 100);
    }

    public RecruiterProfileResponse toRecruiterProfileResponse(RecruiterProfile profile) {
        return RecruiterProfileResponse.builder()
                .id(profile.getId())
                .userId(profile.getUser().getId())
                .fullName(profile.getUser().getFullName())
                .email(profile.getUser().getEmail())
                .phone(profile.getUser().getPhone())
                .accountStatus(profile.getUser().getStatus())
                .designation(profile.getDesignation())
                .department(profile.getDepartment())
                .bio(profile.getBio())
                .approved(profile.isApproved())
                .approvedAt(profile.getApprovedAt())
                .company(toCompanyResponse(profile.getCompany()))
                .createdAt(profile.getCreatedAt())
                .build();
    }

    public JobResponse toJobResponse(Job job, long applicantsCount, Boolean saved, Boolean alreadyApplied,
                                   SkillMatcherUtil.SkillMatchResult match) {
        List<SkillResponse> skills = job.getJobSkills() == null
                ? List.of()
                : job.getJobSkills().stream().map(this::toJobSkillResponse).toList();
        return JobResponse.builder()
                .id(job.getId())
                .title(job.getTitle())
                .description(job.getDescription())
                .requirements(job.getRequirements())
                .responsibilities(job.getResponsibilities())
                .location(job.getLocation())
                .remoteAllowed(job.isRemoteAllowed())
                .jobType(job.getJobType())
                .experienceLevel(job.getExperienceLevel())
                .salaryMin(job.getSalaryMin())
                .salaryMax(job.getSalaryMax())
                .currency(job.getCurrency())
                .openPositions(job.getOpenPositions())
                .applicationDeadline(job.getApplicationDeadline())
                .status(job.getStatus())
                .viewsCount(job.getViewsCount())
                .applicantsCount(applicantsCount)
                .company(toCompanyResponse(job.getCompany()))
                .recruiterId(job.getRecruiter().getId())
                .recruiterName(job.getRecruiter().getUser().getFullName())
                .skills(skills)
                .saved(saved)
                .alreadyApplied(alreadyApplied)
                .matchScore(match != null ? match.matchScore() : null)
                .matchLevel(match != null ? match.matchLevel() : null)
                .matchedSkills(match != null ? match.matchedSkills() : null)
                .missingSkills(match != null ? match.missingSkills() : null)
                .createdAt(job.getCreatedAt())
                .updatedAt(job.getUpdatedAt())
                .build();
    }

    public ApplicationResponse toApplicationResponse(Application app, SkillMatcherUtil.SkillMatchResult match) {
        List<SkillResponse> candidateSkills = app.getCandidate().getSkills() == null
                ? List.of()
                : app.getCandidate().getSkills().stream().map(this::toCandidateSkillResponse).toList();
        return ApplicationResponse.builder()
                .id(app.getId())
                .jobId(app.getJob().getId())
                .jobTitle(app.getJob().getTitle())
                .jobLocation(app.getJob().getLocation())
                .jobType(app.getJob().getJobType())
                .companyId(app.getJob().getCompany().getId())
                .companyName(app.getJob().getCompany().getName())
                .candidateId(app.getCandidate().getId())
                .candidateName(app.getCandidate().getUser().getFullName())
                .candidateEmail(app.getCandidate().getUser().getEmail())
                .candidateHeadline(app.getCandidate().getHeadline())
                .candidateLocation(app.getCandidate().getLocation())
                .candidateExperience(app.getCandidate().getYearsOfExperience())
                .resumeId(app.getResume() != null ? app.getResume().getId() : null)
                .resumeFileName(app.getResume() != null ? app.getResume().getOriginalFileName() : null)
                .coverLetter(app.getCoverLetter())
                .status(app.getStatus())
                .recruiterNotes(app.getRecruiterNotes())
                .matchScore(app.getMatchScore())
                .matchLevel(match != null ? match.matchLevel() : null)
                .matchedSkills(match != null ? match.matchedSkills() : null)
                .missingSkills(match != null ? match.missingSkills() : null)
                .candidateSkills(candidateSkills)
                .appliedAt(app.getAppliedAt())
                .updatedAt(app.getUpdatedAt())
                .build();
    }

    public InterviewResponse toInterviewResponse(Interview interview) {
        Application app = interview.getApplication();
        return InterviewResponse.builder()
                .id(interview.getId())
                .applicationId(app.getId())
                .jobId(app.getJob().getId())
                .jobTitle(app.getJob().getTitle())
                .companyName(app.getJob().getCompany().getName())
                .candidateId(app.getCandidate().getId())
                .candidateName(app.getCandidate().getUser().getFullName())
                .candidateEmail(app.getCandidate().getUser().getEmail())
                .scheduledById(interview.getScheduledBy().getId())
                .scheduledByName(interview.getScheduledBy().getFullName())
                .scheduledAt(interview.getScheduledAt())
                .durationMinutes(interview.getDurationMinutes())
                .mode(interview.getMode())
                .meetingLinkOrLocation(interview.getMeetingLinkOrLocation())
                .interviewerName(interview.getInterviewerName())
                .notes(interview.getNotes())
                .feedback(interview.getFeedback())
                .status(interview.getStatus())
                .createdAt(interview.getCreatedAt())
                .build();
    }

    public NotificationResponse toNotificationResponse(Notification notification) {
        return NotificationResponse.builder()
                .id(notification.getId())
                .type(notification.getType())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .link(notification.getLink())
                .read(notification.isRead())
                .createdAt(notification.getCreatedAt())
                .build();
    }

    public ReportedJobResponse toReportedJobResponse(ReportedJob report) {
        return ReportedJobResponse.builder()
                .id(report.getId())
                .jobId(report.getJob().getId())
                .jobTitle(report.getJob().getTitle())
                .companyName(report.getJob().getCompany().getName())
                .jobStatus(report.getJob().getStatus())
                .reportedById(report.getReportedBy().getId())
                .reportedByName(report.getReportedBy().getFullName())
                .reportedByEmail(report.getReportedBy().getEmail())
                .reason(report.getReason())
                .description(report.getDescription())
                .status(report.getStatus())
                .adminNotes(report.getAdminNotes())
                .resolvedAt(report.getResolvedAt())
                .createdAt(report.getCreatedAt())
                .build();
    }
}
