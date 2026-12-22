package com.jobbridge;

import com.jobbridge.entity.CandidateSkill;
import com.jobbridge.entity.JobSkill;
import com.jobbridge.entity.Skill;
import com.jobbridge.enums.MatchLevel;
import com.jobbridge.util.SkillMatcherUtil;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class SkillMatcherUtilTest {

    @Test
    void shouldReturnHighScoreWhenRequiredSkillsMatch() {
        Skill java = Skill.builder().id(1L).name("Java").build();
        Skill spring = Skill.builder().id(2L).name("Spring Boot").build();
        Skill docker = Skill.builder().id(3L).name("Docker").build();

        List<CandidateSkill> candidateSkills = List.of(
                CandidateSkill.builder().skill(java).build(),
                CandidateSkill.builder().skill(spring).build()
        );
        List<JobSkill> jobSkills = List.of(
                JobSkill.builder().skill(java).required(true).build(),
                JobSkill.builder().skill(spring).required(true).build(),
                JobSkill.builder().skill(docker).required(false).build()
        );

        SkillMatcherUtil.SkillMatchResult result = SkillMatcherUtil.calculateMatch(candidateSkills, jobSkills);

        // Matched weight: 2+2 = 4 out of 2+2+1 = 5 -> 80%
        assertEquals(80, result.matchScore());
        assertEquals(MatchLevel.EXCELLENT, result.matchLevel());
        assertEquals(List.of("Java", "Spring Boot"), result.matchedSkills());
        assertEquals(List.of("Docker"), result.missingSkills());
    }

    @Test
    void shouldMatchCaseInsensitively() {
        List<CandidateSkill> candidateSkills = List.of(
                CandidateSkill.builder().skill(Skill.builder().name("spring boot").build()).build()
        );
        List<JobSkill> jobSkills = List.of(
                JobSkill.builder().skill(Skill.builder().name("Spring Boot").build()).required(true).build()
        );

        SkillMatcherUtil.SkillMatchResult result = SkillMatcherUtil.calculateMatch(candidateSkills, jobSkills);

        assertEquals(100, result.matchScore());
        assertEquals(MatchLevel.EXCELLENT, result.matchLevel());
    }

    @Test
    void shouldReturnZeroWhenCandidateHasNoMatchingSkills() {
        List<CandidateSkill> candidateSkills = List.of(
                CandidateSkill.builder().skill(Skill.builder().name("Python").build()).build()
        );
        List<JobSkill> jobSkills = List.of(
                JobSkill.builder().skill(Skill.builder().name("Java").build()).required(true).build()
        );

        SkillMatcherUtil.SkillMatchResult result = SkillMatcherUtil.calculateMatch(candidateSkills, jobSkills);

        assertEquals(0, result.matchScore());
        assertEquals(MatchLevel.LOW, result.matchLevel());
        assertEquals(List.of("Java"), result.missingSkills());
    }
}
