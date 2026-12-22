package com.jobbridge.repository;

import com.jobbridge.entity.CandidateProfile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface CandidateProfileRepository extends JpaRepository<CandidateProfile, Long> {
    Optional<CandidateProfile> findByUserId(Long userId);
    Optional<CandidateProfile> findByUserEmailIgnoreCase(String email);

    @Query("SELECT DISTINCT c FROM CandidateProfile c " +
           "LEFT JOIN c.skills cs " +
           "LEFT JOIN cs.skill s " +
           "WHERE (:keyword IS NULL OR " +
           "  LOWER(c.user.fullName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "  LOWER(COALESCE(c.headline, '')) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "  LOWER(COALESCE(c.currentTitle, '')) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "  LOWER(COALESCE(s.name, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
           "AND (:location IS NULL OR LOWER(COALESCE(c.location, '')) LIKE LOWER(CONCAT('%', :location, '%')))")
    Page<CandidateProfile> searchCandidates(@Param("keyword") String keyword,
                                            @Param("location") String location,
                                            Pageable pageable);
}
