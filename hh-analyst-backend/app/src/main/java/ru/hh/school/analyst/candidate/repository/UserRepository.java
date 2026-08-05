package ru.hh.school.analyst.candidate.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.candidate.dto.CandidateDashboardRow;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.SelectionResult;
import ru.hh.school.analyst.candidate.entity.Status;
import ru.hh.school.analyst.candidate.entity.User;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
  Optional<User> findByEmail(String email);

  Optional<User> findByEmailIgnoreCase(String email);

  Optional<User> findByTokenValue(String token);

  List<User> findByRoleInOrderByIdAsc(Collection<Role> roles);

  List<User> findAllByRole(Role role);

  User save(User user);

  @Query(value = "SELECT pg_advisory_xact_lock(:userId)", nativeQuery = true)
  void acquireLock(@Param("userId") Long userId);

  @Query("""
      SELECT new ru.hh.school.analyst.candidate.dto.CandidateDashboardRow(u.id, u.firstName, u.lastName, u.middleName, u.email, u.selectionResult, u.birthDate, uni.name, COALESCE(SUM(r.score), 0L), COALESCE(SUM(tr.score), 0L))
      FROM User u
      LEFT JOIN University uni ON uni.id = u.universityId
      LEFT JOIN OpenTaskReview r ON r.answer.candidateTaskAssignment.accountUser = u
      LEFT JOIN TestReview tr ON tr.testAssignment.accountUser = u
      WHERE u.role = 'CANDIDATE' AND (:status IS NULL OR u.selectionResult = :status)
      GROUP BY u.id, u.firstName, u.lastName, u.middleName, u.email, u.selectionResult, u.birthDate, uni.name
      """)
  List<CandidateDashboardRow> findDashboardCandidates(@Param("status") SelectionResult status);
}
