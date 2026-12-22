package com.jobbridge.dto.request;

import com.jobbridge.enums.SkillProficiency;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

public final class ProfileRequests {
    private ProfileRequests() {}

    @Data
    public static class UpdateCandidateProfileRequest {
        @Size(max = 120)
        private String fullName;

        @Size(max = 25)
        private String phone;

        @Size(max = 200)
        private String headline;

        @Size(max = 3000)
        private String bio;

        @Size(max = 150)
        private String location;

        @Size(max = 120)
        private String currentTitle;

        @Min(0)
        @Max(50)
        private Integer yearsOfExperience;

        @DecimalMin("0.0")
        private BigDecimal expectedSalary;

        private String educationDetails;
        private String workExperienceDetails;

        @Size(max = 300)
        private String linkedinUrl;

        @Size(max = 300)
        private String githubUrl;

        @Size(max = 300)
        private String portfolioUrl;

        private Boolean openToWork;
    }

    @Data
    public static class AddCandidateSkillRequest {
        @NotBlank(message = "Skill name is required")
        @Size(max = 80)
        private String skillName;

        @Size(max = 60)
        private String category;

        private SkillProficiency proficiency = SkillProficiency.INTERMEDIATE;
    }

    @Data
    public static class UpdateRecruiterProfileRequest {
        @Size(max = 120)
        private String fullName;

        @Size(max = 25)
        private String phone;

        @Size(max = 120)
        private String designation;

        @Size(max = 100)
        private String department;

        @Size(max = 2000)
        private String bio;
    }

    @Data
    public static class UpdateCompanyRequest {
        @NotBlank(message = "Company name is required")
        @Size(max = 150)
        private String name;

        @Size(max = 100)
        private String industry;

        @Size(max = 50)
        private String companySize;

        @Size(max = 255)
        private String website;

        @Size(max = 150)
        private String location;

        @Size(max = 150)
        private String headquarters;

        @Size(max = 5000)
        private String description;

        @Min(1800)
        @Max(2100)
        private Integer foundedYear;

        @Size(max = 500)
        private String logoUrl;
    }
}
