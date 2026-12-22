package com.jobbridge.dto.response;

import com.jobbridge.enums.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public final class ApiResponses {
    private ApiResponses() {}

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SkillResponse {
        private Long id;
        private String name;
        private String category;
        private SkillProficiency proficiency;
        private Boolean required;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CompanyResponse {
        private Long id;
        private String name;
        private String industry;
        private String companySize;
        private String website;
        private String location;
        private String headquarters;
        private String description;
        private Integer foundedYear;
        private String logoUrl;
        private LocalDateTime createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ResumeResponse {
        private Long id;
        private String originalFileName;
        private String contentType;
        private Long fileSize;
        private boolean primary;
        private LocalDateTime uploadedAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CandidateProfileResponse {
        private Long id;
        private Long userId;
        private String fullName;
        private String email;
        private String phone;
        private String headline;
        private String bio;
        private String location;
        private String currentTitle;
        private Integer yearsOfExperience;
        private BigDecimal expectedSalary;
        private String educationDetails;
        private String workExperienceDetails;
        private String linkedinUrl;
        private String githubUrl;
        private String portfolioUrl;
        private boolean openToWork;
        private List<SkillResponse> skills;
        private List<ResumeResponse> resumes;
        private int profileCompletion;
        private LocalDateTime updatedAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecruiterProfileResponse {
        private Long id;
        private Long userId;
        private String fullName;
        private String email;
        private String phone;
        private AccountStatus accountStatus;
        private String designation;
        private String department;
        private String bio;
        private boolean approved;
        private LocalDateTime approvedAt;
        private CompanyResponse company;
        private LocalDateTime createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class JobResponse {
        private Long id;
        private String title;
        private String description;
        private String requirements;
        private String responsibilities;
        private String location;
        private boolean remoteAllowed;
        private JobType jobType;
        private ExperienceLevel experienceLevel;
        private BigDecimal salaryMin;
        private BigDecimal salaryMax;
        private String currency;
        private Integer openPositions;
        private LocalDate applicationDeadline;
        private JobStatus status;
        private Long viewsCount;
        private long applicantsCount;
        private CompanyResponse company;
        private Long recruiterId;
        private String recruiterName;
        private List<SkillResponse> skills;
        private Boolean saved;
        private Boolean alreadyApplied;
        private Integer matchScore;
        private MatchLevel matchLevel;
        private List<String> matchedSkills;
        private List<String> missingSkills;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ApplicationResponse {
        private Long id;
        private Long jobId;
        private String jobTitle;
        private String jobLocation;
        private JobType jobType;
        private Long companyId;
        private String companyName;
        private Long candidateId;
        private String candidateName;
        private String candidateEmail;
        private String candidateHeadline;
        private String candidateLocation;
        private Integer candidateExperience;
        private Long resumeId;
        private String resumeFileName;
        private String coverLetter;
        private ApplicationStatus status;
        private String recruiterNotes;
        private Integer matchScore;
        private MatchLevel matchLevel;
        private List<String> matchedSkills;
        private List<String> missingSkills;
        private List<SkillResponse> candidateSkills;
        private LocalDateTime appliedAt;
        private LocalDateTime updatedAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SavedJobResponse {
        private Long id;
        private JobResponse job;
        private LocalDateTime savedAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class InterviewResponse {
        private Long id;
        private Long applicationId;
        private Long jobId;
        private String jobTitle;
        private String companyName;
        private Long candidateId;
        private String candidateName;
        private String candidateEmail;
        private Long scheduledById;
        private String scheduledByName;
        private LocalDateTime scheduledAt;
        private Integer durationMinutes;
        private InterviewMode mode;
        private String meetingLinkOrLocation;
        private String interviewerName;
        private String notes;
        private String feedback;
        private InterviewStatus status;
        private LocalDateTime createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class NotificationResponse {
        private Long id;
        private NotificationType type;
        private String title;
        private String message;
        private String link;
        private boolean read;
        private LocalDateTime createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ReportedJobResponse {
        private Long id;
        private Long jobId;
        private String jobTitle;
        private String companyName;
        private JobStatus jobStatus;
        private Long reportedById;
        private String reportedByName;
        private String reportedByEmail;
        private String reason;
        private String description;
        private ReportStatus status;
        private String adminNotes;
        private LocalDateTime resolvedAt;
        private LocalDateTime createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CandidateDashboardResponse {
        private long totalApplications;
        private long shortlistedCount;
        private long interviewsCount;
        private long savedJobsCount;
        private long resumesCount;
        private int profileCompletion;
        private List<ApplicationResponse> recentApplications;
        private List<InterviewResponse> upcomingInterviews;
        private List<JobResponse> recommendedJobs;
        private Map<String, Long> applicationsByStatus;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecruiterDashboardResponse {
        private long totalJobs;
        private long activeJobs;
        private long totalApplicants;
        private long shortlistedCount;
        private long interviewsScheduled;
        private boolean approved;
        private Map<String, Long> applicantsByStatus;
        private List<ApplicationResponse> recentApplications;
        private List<InterviewResponse> upcomingInterviews;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AdminDashboardResponse {
        private long totalUsers;
        private long totalCandidates;
        private long totalRecruiters;
        private long pendingRecruiters;
        private long suspendedUsers;
        private long totalCompanies;
        private long totalJobs;
        private long activeJobs;
        private long totalApplications;
        private long pendingReports;
        private Map<String, Long> applicationsByStatus;
        private Map<String, Long> jobsByType;
        private List<ReportedJobResponse> recentReports;
        private List<RecruiterProfileResponse> pendingRecruiterList;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PublicStatsResponse {
        private long activeJobs;
        private long companies;
        private long candidates;
        private long applications;
    }
}
