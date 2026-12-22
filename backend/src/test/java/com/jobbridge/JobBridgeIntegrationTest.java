package com.jobbridge;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobbridge.entity.User;
import com.jobbridge.enums.AccountStatus;
import com.jobbridge.enums.Role;
import com.jobbridge.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class JobBridgeIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @BeforeEach
    void ensureAdminExists() {
        if (!userRepository.existsByEmailIgnoreCase("admin-it@jobbridge.dev")) {
            userRepository.save(User.builder()
                    .email("admin-it@jobbridge.dev")
                    .password(passwordEncoder.encode("Admin@123"))
                    .fullName("Integration Admin")
                    .role(Role.ADMIN)
                    .status(AccountStatus.ACTIVE)
                    .emailVerified(true)
                    .build());
        }
    }

    @Test
    void fullRecruitmentWorkflowAndRbacShouldWork() throws Exception {
        // 1. Register candidate
        String candReg = """
                {
                  "fullName": "IT Candidate",
                  "email": "cand-flow@jobbridge.dev",
                  "password": "Password@123",
                  "location": "Bengaluru"
                }
                """;
        MvcResult candRes = mockMvc.perform(post("/api/auth/register/candidate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(candReg))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.user.role").value("CANDIDATE"))
                .andReturn();
        String candToken = extractToken(candRes);

        // 2. Candidate CANNOT access admin endpoint (403 Forbidden)
        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + candToken))
                .andExpect(status().isForbidden());

        // 3. Unauthenticated request to protected endpoint returns 401
        mockMvc.perform(get("/api/candidates/profile"))
                .andExpect(status().isUnauthorized());

        // 4. Register recruiter (pending approval)
        String recReg = """
                {
                  "fullName": "IT Recruiter",
                  "email": "rec-flow@jobbridge.dev",
                  "password": "Password@123",
                  "companyName": "TestTech Pvt Ltd",
                  "companyLocation": "Pune"
                }
                """;
        MvcResult recRes = mockMvc.perform(post("/api/auth/register/recruiter")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(recReg))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode recNode = objectMapper.readTree(recRes.getResponse().getContentAsString());
        String recToken = recNode.get("accessToken").asText();
        long recruiterProfileId = recNode.get("user").get("profileId").asLong();

        // 5. Login as admin and approve recruiter
        String adminLogin = """
                {"email": "admin-it@jobbridge.dev", "password": "Admin@123"}
                """;
        String adminToken = extractToken(mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(adminLogin))
                .andExpect(status().isOk())
                .andReturn());

        mockMvc.perform(patch("/api/admin/recruiters/" + recruiterProfileId + "/approve")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.approved").value(true));

        // 6. Approved recruiter posts a job
        String jobBody = """
                {
                  "title": "Java Backend Developer",
                  "description": "Build Spring Boot REST APIs and MySQL schemas for our SaaS platform.",
                  "location": "Bengaluru",
                  "remoteAllowed": true,
                  "jobType": "FULL_TIME",
                  "experienceLevel": "FRESHER",
                  "salaryMin": 600000,
                  "salaryMax": 900000,
                  "skills": [{"name": "Java", "required": true}, {"name": "Spring Boot", "required": true}]
                }
                """;
        MvcResult jobRes = mockMvc.perform(post("/api/jobs")
                        .header("Authorization", "Bearer " + recToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jobBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Java Backend Developer"))
                .andReturn();
        long jobId = objectMapper.readTree(jobRes.getResponse().getContentAsString()).get("id").asLong();

        // 7. Public search finds the job
        mockMvc.perform(get("/api/jobs").param("keyword", "Spring Boot"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value(jobId));

        // 8. Candidate uploads valid PDF resume (starts with %PDF)
        byte[] pdfBytes = "%PDF-1.4\n1 0 obj<<>>endobj\n%%EOF".getBytes();
        MockMultipartFile pdfFile = new MockMultipartFile("file", "resume.pdf", "application/pdf", pdfBytes);
        MvcResult resumeRes = mockMvc.perform(multipart("/api/resumes")
                        .file(pdfFile)
                        .header("Authorization", "Bearer " + candToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.primary").value(true))
                .andReturn();
        long resumeId = objectMapper.readTree(resumeRes.getResponse().getContentAsString()).get("id").asLong();

        // 9. Non-PDF file upload is rejected (400)
        MockMultipartFile txtFile = new MockMultipartFile("file", "notes.txt", "text/plain", "hello".getBytes());
        mockMvc.perform(multipart("/api/resumes")
                        .file(txtFile)
                        .header("Authorization", "Bearer " + candToken))
                .andExpect(status().isBadRequest());

        // 10. Candidate applies for job (201)
        String applyBody = String.format("{\"jobId\": %d, \"resumeId\": %d, \"coverLetter\": \"Great fit!\"}", jobId, resumeId);
        MvcResult appRes = mockMvc.perform(post("/api/applications")
                        .header("Authorization", "Bearer " + candToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(applyBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("APPLIED"))
                .andReturn();
        long appId = objectMapper.readTree(appRes.getResponse().getContentAsString()).get("id").asLong();

        // 11. Duplicate application is rejected (409 Conflict)
        mockMvc.perform(post("/api/applications")
                        .header("Authorization", "Bearer " + candToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(applyBody))
                .andExpect(status().isConflict());

        // 12. Recruiter updates application status to SHORTLISTED
        mockMvc.perform(patch("/api/applications/" + appId + "/status")
                        .header("Authorization", "Bearer " + recToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\": \"SHORTLISTED\", \"recruiterNotes\": \"Strong match\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SHORTLISTED"));
    }

    private String extractToken(MvcResult result) throws Exception {
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("accessToken").asText();
    }
}
