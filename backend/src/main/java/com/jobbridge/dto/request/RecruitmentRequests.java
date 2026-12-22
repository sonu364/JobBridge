package com.jobbridge.dto.request;

import com.jobbridge.enums.*;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public final class RecruitmentRequests {
    private RecruitmentRequests() {}

    @Data
    public static class JobSkillInput {
        @NotBlank(message = "Skill name is required")
        private String name;
        private boolean required = true;
    }

    @Data
    public static class JobRequest {
        @NotBlank(message = "Job title is required")
        @Size(max = 180)
        private String title;

        @NotBlank(message = "Job description is required")
        @Size(min = 20, max = 10000)
        private String description;

        private String requirements;
        private String responsibilities;

        @NotBlank(message = "Location is required")
        @Size(max = 150)
        private String location;

        private boolean remoteAllowed;

        @NotNull(message = "Job type is required")
        private JobType jobType;

        @NotNull(message = "Experience level is required")
        private ExperienceLevel experienceLevel;

        @DecimalMin("0.0")
        private BigDecimal salaryMin;

        @DecimalMin("0.0")
        private BigDecimal salaryMax;

        @Size(max = 10)
        private String currency = "INR";

        @Min(1)
        @Max(500)
        private Integer openPositions = 1;

        private LocalDate applicationDeadline;

        private JobStatus status = JobStatus.ACTIVE;

        private List<JobSkillInput> skills;
    }

    @Data
    public static class ApplyJobRequest {
        @NotNull(message = "Job ID is required")
        private Long jobId;

        private Long resumeId;

        @Size(max = 4000)
        private String coverLetter;
    }

    @Data
    public static class UpdateApplicationStatusRequest {
        @NotNull(message = "Status is required")
        private ApplicationStatus status;

        @Size(max = 2000)
        private String recruiterNotes;
    }

    @Data
    public static class ScheduleInterviewRequest {
        @NotNull(message = "Application ID is required")
        private Long applicationId;

        @NotNull(message = "Interview date and time is required")
        private LocalDateTime scheduledAt;

        @Min(15)
        @Max(240)
        private Integer durationMinutes = 45;

        @NotNull(message = "Interview mode is required")
        private InterviewMode mode = InterviewMode.ONLINE;

        @Size(max = 500)
        private String meetingLinkOrLocation;

        @Size(max = 120)
        private String interviewerName;

        @Size(max = 2000)
        private String notes;
    }

    @Data
    public static class UpdateInterviewRequest {
        private LocalDateTime scheduledAt;

        @Min(15)
        @Max(240)
        private Integer durationMinutes;

        private InterviewMode mode;

        @Size(max = 500)
        private String meetingLinkOrLocation;

        @Size(max = 120)
        private String interviewerName;

        @Size(max = 2000)
        private String notes;

        @Size(max = 2000)
        private String feedback;

        private InterviewStatus status;
    }

    @Data
    public static class ReportJobRequest {
        @NotBlank(message = "Reason is required")
        @Size(max = 120)
        private String reason;

        @Size(max = 2000)
        private String description;
    }

    @Data
    public static class ResolveReportRequest {
        @NotNull(message = "Report status is required")
        private ReportStatus status;

        @Size(max = 2000)
        private String adminNotes;

        private boolean removeJob;
    }

    @Data
    public static class UpdateAccountStatusRequest {
        @NotNull(message = "Account status is required")
        private AccountStatus status;
    }

    @Data
    public static class UpdateJobStatusRequest {
        @NotNull(message = "Job status is required")
        private JobStatus status;
    }
}
