package com.jobbridge.util;

import com.jobbridge.entity.CandidateSkill;
import com.jobbridge.entity.JobSkill;
import com.jobbridge.enums.MatchLevel;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Simple, deterministic skill-based job matching utility using plain Java Collections.
 * Easy to understand, test, and explain in technical interviews.
 */
public final class SkillMatcherUtil {

    private SkillMatcherUtil() {
    }

    public record SkillMatchResult(
            int matchScore,
            MatchLevel matchLevel,
            List<String> matchedSkills,
            List<String> missingSkills
    ) {
    }

    public static SkillMatchResult calculateMatch(Collection<CandidateSkill> candidateSkills,
                                                  Collection<JobSkill> jobSkills) {
        if (jobSkills == null || jobSkills.isEmpty()) {
            return new SkillMatchResult(100, MatchLevel.GOOD, List.of(), List.of());
        }

        Set<String> candidateSkillNames = candidateSkills == null
                ? Set.of()
                : candidateSkills.stream()
                .map(cs -> cs.getSkill().getName().trim().toLowerCase())
                .collect(Collectors.toSet());

        List<String> matched = new ArrayList<>();
        List<String> missing = new ArrayList<>();

        int totalWeight = 0;
        int matchedWeight = 0;

        // Required skills carry weight 2; preferred/optional skills carry weight 1.
        for (JobSkill jobSkill : jobSkills) {
            String displayName = jobSkill.getSkill().getName();
            String normalized = displayName.trim().toLowerCase();
            int weight = jobSkill.isRequired() ? 2 : 1;
            totalWeight += weight;

            if (candidateSkillNames.contains(normalized)) {
                matched.add(displayName);
                matchedWeight += weight;
            } else {
                missing.add(displayName);
            }
        }

        int score = totalWeight == 0 ? 0 : (int) Math.round((matchedWeight * 100.0) / totalWeight);
        return new SkillMatchResult(score, resolveLevel(score), matched, missing);
    }

    private static MatchLevel resolveLevel(int score) {
        if (score >= 80) {
            return MatchLevel.EXCELLENT;
        }
        if (score >= 60) {
            return MatchLevel.GOOD;
        }
        if (score >= 35) {
            return MatchLevel.PARTIAL;
        }
        return MatchLevel.LOW;
    }
}
