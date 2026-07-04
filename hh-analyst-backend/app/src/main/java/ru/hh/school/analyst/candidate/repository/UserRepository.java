package ru.hh.school.analyst.candidate.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.candidate.dto.CandidateDashboardResponse;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.User;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    Optional<User> findByTokenValue(String token);

    List<User> findAllByRole(Role role);

    User save(User user);

    @Query(value = "SELECT pg_advisory_xact_lock(:userId)", nativeQuery = true)
    void acquireLock(@Param("userId") Long userId);

    @Query("""
        SELECT new ru.hh.school.analyst.candidate.dto.CandidateDashboardResponse(u.firstName, u.lastName, u.email, u.selectionResult, COALESCE(SUM(r.score), 0L))
        FROM User u
        LEFT JOIN OpenTaskReview r ON r.answer.candidateTaskAssignment.accountUser = u
        WHERE u.role = :role
        GROUP BY u.id, u.firstName, u.lastName, u.email, u.selectionResult
        """)
    List<CandidateDashboardResponse> findDashboardCandidates(@Param("role") Role role);
}
