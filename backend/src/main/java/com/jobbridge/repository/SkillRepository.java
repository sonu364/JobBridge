package com.jobbridge.repository;

import com.jobbridge.entity.Skill;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SkillRepository extends JpaRepository<Skill, Long> {
    Optional<Skill> findByNameIgnoreCase(String name);
    List<Skill> findAllByOrderByNameAsc();
    List<Skill> findByNameContainingIgnoreCaseOrderByNameAsc(String query);
}
